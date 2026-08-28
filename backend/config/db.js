const mongoose = require('mongoose');

let mongoMemoryServer = null;

const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI;

    if (mongoUri && mongoUri.trim() !== '') {
      console.log('🔄 Connecting to provided MongoDB URI...');
      await mongoose.connect(mongoUri, {
        serverSelectionTimeoutMS: 5000,
      });
      console.log(`✅ MongoDB Connected to: ${mongoose.connection.host}`);
    } else {
      throw new Error('No external MONGO_URI configured');
    }
  } catch (err) {
    console.log(`⚠️ External MongoDB connection notice (${err.message}).`);
    console.log('🚀 Initializing embedded In-Memory MongoDB for effortless zero-config development...');
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      mongoMemoryServer = await MongoMemoryServer.create();
      const memoryUri = mongoMemoryServer.getUri();
      await mongoose.connect(memoryUri);
      console.log(`✅ Embedded In-Memory MongoDB connected successfully at: ${memoryUri}`);
    } catch (memErr) {
      console.error('❌ Failed to initialize MongoDB:', memErr);
      process.exit(1);
    }
  }
};

const closeDB = async () => {
  await mongoose.connection.close();
  if (mongoMemoryServer) {
    await mongoMemoryServer.stop();
  }
};

module.exports = { connectDB, closeDB };
