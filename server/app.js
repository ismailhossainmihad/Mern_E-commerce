import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import morgan from 'morgan';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import path from 'path';
import { fileURLToPath } from 'url';
import User from './models/User.js';
import bcrypt from 'bcryptjs';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

// -----------------------------------------------------------------------------
// ESM __filename / __dirname shim
//
// Node.js does not provide __filename or __dirname in ES module scope. The
// following code constructs them using the import.meta.url, enabling the rest
// of this file to reference the correct directory. Without this shim,
// attempting to use __dirname would result in a ReferenceError when running
// with "type": "module" in package.json. See
// https://nodejs.org/api/esm.html#no-commonjs-vars-in-es-modules for details.
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from .env file
dotenv.config();

// Connect to the database
connectDB();

// -----------------------------------------------------------------------------
// Ensure an admin user exists
//
// When the application starts, we check if there is at least one user with the
// role of "admin". If none is found, a default admin account is created with
// the email `admin@example.com` and password `admin123`. This ensures that
// first-time setups always have an administrative user for logging in and
// managing the application. Only one admin is created; subsequent startups
// leave existing admins untouched.
async function ensureAdminExists() {
  try {
    const existingAdmin = await User.findOne({ role: 'admin' });
    if (!existingAdmin) {
      // Use environment variables to determine the admin's email and password. If
      // they are not provided (e.g. in development), fall back to sensible
      // defaults. This allows deployment platforms like Render to configure
      // credentials without modifying the source code.
      const email = process.env.ADMIN_EMAIL || 'admin@example.com';
      const password = process.env.ADMIN_PASSWORD || 'admin123';
      const hashedPassword = await bcrypt.hash(password, 10);
      const admin = await User.create({
        name: 'Admin User',
        email,
        password: hashedPassword,
        role: 'admin',
        phone: '0000000000',
        address: 'Default Admin Address',
      });
      console.log(`🛡️  Default admin created: ${admin.email}`);
    }
  } catch (err) {
    console.error('Error ensuring admin existence:', err);
  }
}

// Invoke the admin check without awaiting it to avoid blocking app startup
ensureAdminExists();

const app = express();

// Logging middleware
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Enable CORS for all origins
app.use(cors());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
// Image upload route
app.use('/api/upload', uploadRoutes);

// Serve uploaded files statically so they can be accessed by the frontend.
// Images are stored in the `uploads` folder relative to the server directory.
// Using __dirname ensures the correct absolute path is served regardless of
// where the app is started from. When a file is uploaded via the
// uploadRoutes it is saved into `<projectRoot>/server/uploads`. The
// `express.static` middleware will map requests starting with `/uploads`
// to this folder.
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Root endpoint
app.get('/', (req, res) => {
  res.send('API is running...');
});

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));