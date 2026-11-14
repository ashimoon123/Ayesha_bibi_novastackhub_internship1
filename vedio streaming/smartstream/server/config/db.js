import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongodInstance = null;

const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/smartstream';

  try {
    // Attempt connecting to the configured MongoDB URI (local or Atlas)
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2000
    });
    console.log(`[Database] Connected to MongoDB at: ${uri}`);
  } catch (error) {
    console.warn(`[Database Notice] Could not connect to primary MongoDB at ${uri} (${error.message}).`);
    console.log(`[Database Fallback] Initializing high-speed embedded MongoDB Memory Server for immediate lab demonstration...`);

    try {
      mongodInstance = await MongoMemoryServer.create();
      const fallbackUri = mongodInstance.getUri();
      await mongoose.connect(fallbackUri);
      console.log(`[Database Fallback] Successfully connected to Embedded MongoDB: ${fallbackUri}`);
    } catch (fallbackError) {
      console.error(`[Database Error] Failed to initialize embedded MongoDB: ${fallbackError.message}`);
      process.exit(1);
    }
  }
};

export default connectDB;
