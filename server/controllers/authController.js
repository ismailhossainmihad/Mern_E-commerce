import asyncHandler from 'express-async-handler';
import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';

/**
 * Register a new user. Buyers, sellers and admins are created
 * differently based on the provided `role`. Sellers may provide a
 * `shopName` and `shopAddress` which will be visible to buyers for
 * trust. Emails must be unique.
 */
export const registerUser = asyncHandler(async (req, res) => {
  const {
    name,
    email,
    password,
    role = 'buyer',
    phone,
    address,
    avatar,
    shopName,
    shopAddress,
  } = req.body;

  const userExists = await User.findOne({ email });
  if (userExists) {
    res.status(400);
    throw new Error('User already exists');
  }

  const user = await User.create({
    name,
    email,
    password,
    role,
    phone,
    address,
    avatar,
    shopName,
    shopAddress,
  });

  if (user) {
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      address: user.address,
      avatar: user.avatar,
      shopName: user.shopName,
      shopAddress: user.shopAddress,
      token: generateToken(user._id),
    });
  } else {
    res.status(400);
    throw new Error('Invalid user data');
  }
});

/**
 * Authenticate a user and return a JWT token along with basic profile
 * information. Throws an error if the email/password combination is
 * invalid.
 */
export const authUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });

  if (user && (await user.matchPassword(password))) {
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      address: user.address,
      avatar: user.avatar,
      shopName: user.shopName,
      shopAddress: user.shopAddress,
      token: generateToken(user._id),
    });
  } else {
    res.status(401);
    throw new Error('Invalid email or password');
  }
});

/**
 * Return the authenticated user's profile data. Requires the user to be
 * authenticated via the protect middleware.
 */
export const getMe = asyncHandler(async (req, res) => {
  if (!req.user) {
    res.status(401);
    throw new Error('Not authorized');
  }
  res.json(req.user);
});

/**
 * Update the authenticated user's profile. Supports changing name,
 * email, phone, address, avatar, shopName, shopAddress and password.
 */
export const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  user.name = req.body.name || user.name;
  user.email = req.body.email || user.email;
  user.phone = req.body.phone || user.phone;
  user.address = req.body.address || user.address;
  user.avatar = req.body.avatar || user.avatar;
  if (user.role === 'seller') {
    user.shopName = req.body.shopName || user.shopName;
    user.shopAddress = req.body.shopAddress || user.shopAddress;
  }
  if (req.body.password) {
    user.password = req.body.password;
  }
  const updatedUser = await user.save();
  res.json({
    _id: updatedUser._id,
    name: updatedUser.name,
    email: updatedUser.email,
    role: updatedUser.role,
    phone: updatedUser.phone,
    address: updatedUser.address,
    avatar: updatedUser.avatar,
    shopName: updatedUser.shopName,
    shopAddress: updatedUser.shopAddress,
    token: generateToken(updatedUser._id),
  });
});