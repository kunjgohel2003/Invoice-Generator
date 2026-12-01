import mongoose from "mongoose";

/**
 * Connects to MongoDB database using Mongoose.
 * Fails fast and exits process if connection cannot be established.
 */
export async function connectDB() {
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/invoice_generator";
  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`[MongoDB] Connected successfully: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`[MongoDB Fatal Error] Connection failed: ${error.message}`);
    console.error(`[MongoDB Fatal Error] MongoDB is strictly required. Server is shutting down.`);
    process.exit(1);
  }
}

export default connectDB;
