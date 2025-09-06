import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import createError from 'http-errors';
import mongoose from 'mongoose';

dotenv.config();

import connectMongoAtlas from './src/config/db.js';
// import router from './src/routes/index.js';
// import { errorHandler } from './src/middlewares/errorHandler.js';
// import { corsOptions } from './config/cors.js';

const app = express();
const port = process.env.PORT || 3001;

// Middleware
app.use(helmet());
app.use(compression({ level: 6 }));
app.use(cookieParser());
app.use(morgan('dev'));
// app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Database Connection
// connectMongoAtlas();

// Routes
// app.use('/api', router);

// Health Check
app.get('/health', async (req, res) => {
  try {
    await mongoose.connection.db.admin().ping();
    res.status(200).json({
      status: 'OK',
      timestamp: new Date().toISOString(),
      database: 'Connected',
    });
  } catch (err) {
    res.status(500).json({
      status: 'Error',
      timestamp: new Date().toISOString(),
      database: 'Disconnected',
      error: err.message,
    });
  }
});

// 404 Handler
app.use((req, res, next) => {
  next(createError(404, 'Route not found'));
});

// Error Handler
// app.use(errorHandler);

// Start Server
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});

// Handle unhandled promise rejections and exceptions
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
  process.exit(1);
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});