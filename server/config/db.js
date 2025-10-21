import mongoose from 'mongoose';

/**
 * Connect to MongoDB using the connection string provided in the
 * environment. If the connection fails the process will exit with an
 * error code. On success the database host is logged to the console.
 */
const connectDB = async () => {
  try {
    // Attempt to use the provided connection string from the environment. If none
    // is defined (e.g. no `.env` file present), fall back to a sensible default
    // that points to a local MongoDB instance. Without this guard the seeder
    // script will throw "The `uri` parameter to `openUri()` must be a string".
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/mernecom';
    const conn = await mongoose.connect(mongoUri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;