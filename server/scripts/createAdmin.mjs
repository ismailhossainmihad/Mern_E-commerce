import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';

/*
 * This script programmatically creates a default admin user in the database.
 * It checks for an existing admin first; if none is found, a new admin is
 * inserted with the email `admin@example.com` and password `admin123`. Use
 * this script when you need to manually seed an admin into a database that
 * does not already contain one. To run, execute:
 *
 *   node scripts/createAdmin.mjs
 *
 * Ensure that MONGO_URI in your server/.env file points to the correct
 * database. This script will connect to that database before performing
 * operations.
 */

dotenv.config();

async function createAdmin() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is not defined in .env');
    }
    await mongoose.connect(process.env.MONGO_URI);

    const existingAdmin = await User.findOne({ role: 'admin' });
    if (existingAdmin) {
      console.log('Admin already exists:', existingAdmin.email);
      await mongoose.disconnect();
      return;
    }

    const hashedPassword = bcrypt.hashSync('admin123', 10);
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: hashedPassword,
      role: 'admin',
      phone: '0000000000',
      address: 'Default Admin Address',
    });

    console.log('Admin created successfully:', admin.email);
    await mongoose.disconnect();
  } catch (err) {
    console.error('Error creating admin:', err.message);
    await mongoose.disconnect();
    process.exit(1);
  }
}

createAdmin();