import express from 'express';
import {
  getProducts,
  searchProducts,
  getProductBySlug,
  sellerCreateProduct,
  requestPriceUpdate,
  approveProduct,
  rejectProduct,
  approvePriceUpdate,
  adminCreateProduct,
  getSellerProducts,
  getAllProductsAdmin,
  getPendingProductsAdmin,
} from '../controllers/productController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public routes
// Note: Place specific routes before the dynamic slug route to avoid conflicts.
router.get('/', getProducts);
router.get('/search', searchProducts);

// Seller routes
router.post('/', protect, authorize('seller'), sellerCreateProduct);
router.put('/:id/request-price', protect, authorize('seller'), requestPriceUpdate);
router.get('/my', protect, authorize('seller'), getSellerProducts);

// Admin routes
router.post('/company', protect, authorize('admin'), adminCreateProduct);
router.get('/admin/pending', protect, authorize('admin'), getPendingProductsAdmin);
router.get('/admin', protect, authorize('admin'), getAllProductsAdmin);
router.put('/:id/approve', protect, authorize('admin'), approveProduct);
router.put('/:id/reject', protect, authorize('admin'), rejectProduct);
router.put('/:id/price-approve', protect, authorize('admin'), approvePriceUpdate);

// Dynamic product slug route must come last to avoid matching above routes
router.get('/:slug', getProductBySlug);

export default router;