const mongoose = require('mongoose');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/opspilot';

let isConnected = false;
let connectionState = 'disconnected';

const connectDB = async () => {
  if (isConnected) {
    console.log('MongoDB already connected');
    return;
  }

  try {
    await mongoose.connect(MONGODB_URI, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });
    isConnected = true;
    connectionState = 'connected';
    console.log(`MongoDB connected to ${MONGODB_URI}`);
  } catch (error) {
    connectionState = 'disconnected';
    console.error('Failed to connect to MongoDB:', error.message);
    throw error;
  }
};

// Listen for connection events
mongoose.connection.on('connected', () => {
  isConnected = true;
  connectionState = 'connected';
  console.log('Mongoose connection established');
});

mongoose.connection.on('error', (err) => {
  console.error('Mongoose connection error:', err.message);
  connectionState = 'error';
});

mongoose.connection.on('disconnected', () => {
  isConnected = false;
  connectionState = 'disconnected';
  console.log('Mongoose disconnected');
});

// Graceful shutdown
process.on('SIGINT', async () => {
  await mongoose.connection.close();
  console.log('MongoDB connection closed due to app termination');
  process.exit(0);
});

module.exports = {
  connectDB,
  getConnectionState: () => connectionState,
  getReadyState: () => mongoose.connection.readyState,
  isConnected: () => isConnected,
};