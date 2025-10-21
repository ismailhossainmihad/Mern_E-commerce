import asyncHandler from 'express-async-handler';
import Product from '../models/Product.js';
import User from '../models/User.js';

/**
 * Get all approved products. Supports optional query parameters for
 * filtering by seller id (admin only), category or brand. Only
 * products with status 'approved' are returned to buyers. Admins and
 * sellers can see their own pending and rejected products via
 * dedicated routes (not implemented here).
 */
export const getProducts = asyncHandler(async (req, res) => {
  // Only return products that have been approved. Buyers should not see
  // pending or rejected items. Admins/sellers use separate routes.
  const filter = { status: 'approved' };
  // Pagination parameters: page number and page size. Defaults are 1 and 8.
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 8;
  const skip = (page - 1) * limit;
  // Count total approved products for computing total pages
  const count = await Product.countDocuments(filter);
  const products = await Product.find(filter)
    .populate('seller', 'name email shopName')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);
  const pages = Math.ceil(count / limit);
  res.json({ products, page, pages });
});

/**
 * Search products by keyword, category, brand or seller name. The
 * results are restricted to approved products. The `keyword` search
 * matches against name, description and brand fields. Searching by
 * seller uses the seller's `name` or `shopName`.
 */
export const searchProducts = asyncHandler(async (req, res) => {
  const { keyword, category, brand, seller } = req.query;
  const filter = { status: 'approved' };
  if (keyword) {
    const regex = new RegExp(keyword, 'i');
    filter.$or = [
      { name: regex },
      { description: regex },
      { brand: regex },
      { category: regex },
    ];
  }
  if (category) {
    filter.category = new RegExp(category, 'i');
  }
  if (brand) {
    filter.brand = new RegExp(brand, 'i');
  }
  if (seller) {
    const sellerUser = await User.findOne({
      $or: [
        { name: new RegExp(seller, 'i') },
        { shopName: new RegExp(seller, 'i') },
      ],
    });
    if (sellerUser) {
      filter.seller = sellerUser._id;
    } else {
      // return empty list if seller not found
      return res.json({ products: [], page: 1, pages: 0 });
    }
  }
  // Pagination parameters
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 8;
  const skip = (page - 1) * limit;
  const count = await Product.countDocuments(filter);
  const products = await Product.find(filter)
    .populate('seller', 'name email shopName')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);
  const pages = Math.ceil(count / limit);
  res.json({ products, page, pages });
});

/**
 * Retrieve a single product by its slug. Only approved products are
 * returned to anonymous users. Sellers and admins can view their own
 * products regardless of status via dashboard pages (not shown here).
 */
export const getProductBySlug = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const product = await Product.findOne({ slug }).populate(
    'seller',
    'name email shopName'
  );
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  if (product.status !== 'approved' && (!req.user || req.user.role === 'buyer')) {
    res.status(404);
    throw new Error('Product not found');
  }
  res.json(product);
});

/**
 * Helper function to generate a URL‑friendly slug from a product name.
 * Spaces are replaced with dashes and a timestamp is appended to
 * ensure uniqueness.
 *
 * @param {string} name Product name
 */
const generateSlug = (name) => {
  return (
    name
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9\-]/g, '') +
    '-' +
    Date.now()
  );
};

/**
 * Seller creates a new product. The product is stored with
 * `pending` status until an admin approves it. Sellers must be
 * authenticated and authorized via the `authorize('seller')` middleware.
 */
export const sellerCreateProduct = asyncHandler(async (req, res) => {
  const {
    name,
    image,
    brand,
    category,
    description,
    price,
    countInStock,
  } = req.body;

  // Validate that an image path is provided. The frontend should upload
  // the image via /api/upload before creating the product, then send
  // the returned path in the request body. Without an image the
  // product would fail Mongoose validation because the `image` field
  // is required on the schema. Explicitly check here to give a
  // user-friendly error message instead of an internal server error.
  if (!image || image.trim() === '') {
    res.status(400);
    throw new Error('Image is required');
  }
  const slug = generateSlug(name);
  const product = await Product.create({
    name,
    slug,
    image,
    brand,
    category,
    description,
    price,
    countInStock,
    seller: req.user._id,
    status: 'pending',
    companyOwned: false,
  });
  res.status(201).json({ message: 'Product submitted for approval', product });
});

/**
 * Sellers may request a price update for an approved or rejected product.
 * The new price is stored in `pendingPrice` and the status is set to
 * `pending` until reviewed by an admin. Only the product owner may
 * request a price change.
 */
export const requestPriceUpdate = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { newPrice } = req.body;
  const product = await Product.findById(id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  if (!product.seller || product.seller.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to update this product');
  }
  product.pendingPrice = newPrice;
  product.status = 'pending';
  await product.save();
  res.json({ message: 'Price update requested', product });
});

/**
 * Admin approves a product listing. The product becomes visible to
 * buyers. The approving admin's id is stored for auditing.
 */
export const approveProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const product = await Product.findById(id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  product.status = 'approved';
  product.pendingPrice = undefined;
  product.approvedBy = req.user._id;
  await product.save();
  res.json({ message: 'Product approved', product });
});

/**
 * Admin rejects a product listing. It will not be shown to buyers.
 */
export const rejectProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const product = await Product.findById(id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  product.status = 'rejected';
  product.pendingPrice = undefined;
  product.approvedBy = req.user._id;
  await product.save();
  res.json({ message: 'Product rejected', product });
});

/**
 * Admin approves a pending price update. If no pending price exists
 * an error is thrown. Once approved the price is updated and
 * pendingPrice is cleared.
 */
export const approvePriceUpdate = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const product = await Product.findById(id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  if (product.pendingPrice === undefined) {
    res.status(400);
    throw new Error('No pending price update');
  }
  product.price = product.pendingPrice;
  product.pendingPrice = undefined;
  product.status = 'approved';
  product.approvedBy = req.user._id;
  await product.save();
  res.json({ message: 'Price update approved', product });
});

/**
 * Admin creates a product on behalf of the company. Company products
 * are automatically approved and flagged as companyOwned. They do not
 * have a seller reference.
 */
export const adminCreateProduct = asyncHandler(async (req, res) => {
  const {
    name,
    image,
    brand,
    category,
    description,
    price,
    countInStock,
  } = req.body;

  // Validate that an image path is provided. Admins should upload
  // company product images via /api/upload and include the returned
  // path here. Without an image the product creation would fail at
  // schema validation time. Checking up front surfaces a clear
  // validation error.
  if (!image || image.trim() === '') {
    res.status(400);
    throw new Error('Image is required');
  }
  const slug = generateSlug(name);
  const product = await Product.create({
    name,
    slug,
    image,
    brand,
    category,
    description,
    price,
    countInStock,
    status: 'approved',
    companyOwned: true,
    approvedBy: req.user._id,
  });
  res.status(201).json({ message: 'Company product created', product });
});

/**
 * Return all products belonging to the authenticated seller. Includes
 * pending, approved and rejected products. This route is used by
 * sellers to manage their inventory.
 */
export const getSellerProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({ seller: req.user._id }).sort({
    createdAt: -1,
  });
  res.json(products);
});

/**
 * Admin: return all products in the database. Includes pending, approved
 * and rejected products. Used by the admin dashboard to review
 * listings and price change requests.
 */
export const getAllProductsAdmin = asyncHandler(async (req, res) => {
  // Support optional status filter and pagination for admin
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 20;
  const skip = (page - 1) * limit;
  // Build a filter based on query params. If a status is provided
  // it is coerced to lowercase and applied. Otherwise all products
  // are returned. Additional filters can be added here if needed.
  const filter = {};
  if (req.query.status) {
    filter.status = req.query.status.toString().toLowerCase();
  }
  const count = await Product.countDocuments(filter);
  const products = await Product.find(filter)
    .populate('seller', 'name email shopName')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);
  res.json({ products, page, pages: Math.ceil(count / limit), count });
});

/**
 * Admin: return only products with pending status. Supports pagination.
 * This helper endpoint makes it easier for the admin dashboard to
 * display pending products without needing to fetch all products and
 * filter client‑side.
 */
export const getPendingProductsAdmin = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 20;
  const skip = (page - 1) * limit;
  const filter = { status: 'pending' };
  const count = await Product.countDocuments(filter);
  const products = await Product.find(filter)
    .populate('seller', 'name email shopName')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);
  res.json({ products, page, pages: Math.ceil(count / limit), count });
});