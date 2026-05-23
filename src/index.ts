import mongoose from 'mongoose';
import { App } from './infrastructure/webserver/app';
import { config } from './config';

// 1. Uncaught Exception handler to prevent silent crashes
process.on('uncaughtException', (err: Error) => {
  console.error('💥 Uncaught Exception! Shutting down gracefully...');
  console.error(err.name, err.message, err.stack);
  process.exit(1);
});

// 2. Initialize application
const appInstance = new App().app;
let server: any;

// 3. Connect to MongoDB and start Express server
const startServer = async () => {
  try {
    console.log('🔄 Connecting to MongoDB...');
    mongoose.set('strictQuery', true);
    await mongoose.connect(config.MONGO_URI);
    console.log('✅ Connected to MongoDB successfully.');

    server = appInstance.listen(config.PORT, () => {
      console.log(`🚀 Server is running in ${config.NODE_ENV} mode on port ${config.PORT}`);
    });
  } catch (error) {
    console.error('❌ Failed to start the server:', error);
    process.exit(1);
  }
};

startServer();

// 4. Unhandled Promise Rejection handler
process.on('unhandledRejection', (reason: any) => {
  console.error('💥 Unhandled Rejection! Shutting down server...');
  console.error(reason);
  if (server) {
    server.close(() => {
      process.exit(1);
    });
  } else {
    process.exit(1);
  }
});

// 5. Graceful shutdown handler on system signals (SIGTERM/SIGINT)
const gracefulShutdown = () => {
  console.log('🔄 Signal received. Shutting down server gracefully...');
  if (server) {
    server.close(() => {
      console.log('💤 Express server closed.');
      mongoose.connection.close().then(() => {
        console.log('💤 MongoDB connection closed.');
        process.exit(0);
      });
    });
  } else {
    process.exit(0);
  }
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);
