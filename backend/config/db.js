const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // Emergent platform provides MONGO_URL; locally MONGO_URI is also accepted
    const uri = process.env.MONGO_URL || process.env.MONGO_URI;
    if (!uri) {
      throw new Error('MONGO_URL (or MONGO_URI) is not set');
    }
    const dbName = process.env.DB_NAME || undefined;
    const conn = await mongoose.connect(uri, dbName ? { dbName } : undefined);
    console.log(`✅ MongoDB Connected: ${conn.connection.host} / ${conn.connection.name}`);
  } catch (error) {
    console.error(`❌ MongoDB Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
