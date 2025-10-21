import asyncHandler from 'express-async-handler';
import Order from '../models/Order.js';
import Product from '../models/Product.js';

/**
 * Create a new order for the authenticated user. Validates that
 * orderItems is provided and computes the total price. In a real
 * application you would integrate a payment gateway here.
 */
export const createOrder = asyncHandler(async (req, res) => {
  const { orderItems, shippingAddress, paymentMethod } = req.body;
  if (!orderItems || orderItems.length === 0) {
    res.status(400);
    throw new Error('No order items');
  }
  // Compute pricing
  let itemsPrice = 0;
  for (const item of orderItems) {
    const product = await Product.findById(item.product);
    if (!product || product.status !== 'approved') {
      res.status(400);
      throw new Error('Invalid product in order');
    }
    itemsPrice += item.qty * product.price;
    item.name = product.name;
    item.image = product.image;
    item.price = product.price;
  }
  const shippingPrice = 0; // free shipping
  const taxPrice = 0;
  const totalPrice = itemsPrice + shippingPrice + taxPrice;
  const order = await Order.create({
    user: req.user._id,
    orderItems,
    shippingAddress,
    paymentMethod: paymentMethod || 'COD',
    itemsPrice,
    shippingPrice,
    taxPrice,
    totalPrice,
  });
  res.status(201).json(order);
});

/**
 * Return the authenticated user's own orders.
 */
export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(orders);
});

/**
 * Return a single order by id. Buyers may only fetch their own orders.
 * Admins can fetch any order.
 */
export const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate(
    'user',
    'name email'
  );
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }
  if (
    req.user.role !== 'admin' &&
    order.user._id.toString() !== req.user._id.toString()
  ) {
    res.status(403);
    throw new Error('Not authorized to view this order');
  }
  res.json(order);
});

/**
 * Mark an order as paid. In this demo the payment is stubbed and will
 * simply mark the order paid immediately. Real integrations should
 * perform proper payment processing.
 */
export const payOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }
  if (order.isPaid) {
    res.status(400);
    throw new Error('Order already paid');
  }
  if (
    req.user.role !== 'admin' &&
    order.user.toString() !== req.user._id.toString()
  ) {
    res.status(403);
    throw new Error('Not authorized to pay this order');
  }
  order.isPaid = true;
  order.paidAt = Date.now();
  const updatedOrder = await order.save();
  res.json(updatedOrder);
});