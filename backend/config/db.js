import mongoose from 'mongoose';

const connectDB = async () => {
  const mongoURI = process.env.MONGO_URI;
  
  if (!mongoURI) {
    console.warn('\x1b[33m%s\x1b[0m', '⚠️  WARNING: MONGO_URI is not defined in the environment.');
    console.log('\x1b[36m%s\x1b[0m', 'ℹ️  System will operate in LOCAL FALLBACK mode (using local JSON database registry).');
    return false;
  }

  try {
    const conn = await mongoose.connect(mongoURI);
    console.log('\x1b[32m%s\x1b[0m', `✅ MongoDB Connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.error('\x1b[31m%s\x1b[0m', `❌ MongoDB connection error: ${error.message}`);
    console.log('\x1b[36m%s\x1b[0m', 'ℹ️  System will failover to LOCAL FALLBACK mode (using local JSON database registry).');
    return false;
  }
};

export default connectDB;
