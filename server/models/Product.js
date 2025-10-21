import mongoose from 'mongoose';

/**
 * Product schema holds all relevant information about a listing. Each
 * product can be created by a seller or by the admin (companyOwned).
 * Products created by sellers require approval by an admin before
 * becoming visible. Sellers can request price updates which are
 * stored in `pendingPrice` until approved by an admin.
 */
const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    image: { type: String, required: true },
    brand: { type: String, required: true },
    category: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, default: 0 },
    pendingPrice: { type: Number },
    countInStock: { type: Number, required: true, default: 0 },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    companyOwned: { type: Boolean, default: false },
  },
  {
    timestamps: true,
  }
);

const Product = mongoose.model('Product', productSchema);
export default Product;