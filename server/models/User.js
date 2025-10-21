import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

/**
 * User schema defines the authentication and profile details for every
 * customer, seller and admin in the system. Sellers have additional
 * fields (shopName and shopAddress) to build trust with buyers. The
 * `role` field determines permissions within the application.
 */
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ['admin', 'seller', 'buyer'],
      default: 'buyer',
    },
    phone: { type: String },
    address: { type: String },
    avatar: {
      type: String,
      default:
        'https://res.cloudinary.com/demo/image/upload/v1690890000/default-avatar.png',
    },
    shopName: { type: String },
    shopAddress: { type: String },
  },
  {
    timestamps: true,
  }
);

// Compare entered password to hashed password stored in DB
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Hash password before saving if it has been modified or new
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

const User = mongoose.model('User', userSchema);
export default User;