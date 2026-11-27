const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config();

// Import routes
const authRoutes = require('./routes/auth');
const vehicleRoutes = require('./routes/vehicles');
const adminRoutes = require('./routes/admin');
const priceEstimatorRoutes = require('./routes/priceEstimator');

// Initialize app
const app = express();

// ============================================
// MIDDLEWARE
// ============================================

// CORS - Allow all origins (configure as needed for production)
app.use(cors({
  origin: '*',
  credentials: true
}));

// JSON parser
app.use(express.json());

// URL encoded parser
app.use(express.urlencoded({ extended: true }));

// Serve uploaded images statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ============================================
// DATABASE CONNECTION
// ============================================

mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch(err => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });

// ============================================
// ROUTES
// ============================================

// Authentication routes
app.use('/api/auth', authRoutes);

// Vehicle routes
app.use('/api/vehicles', vehicleRoutes);

// Admin routes
app.use('/api/admin', adminRoutes);

// Price Estimator routes
app.use('/api/price-estimator', priceEstimatorRoutes);

// ============================================
// HEALTH CHECK
// ============================================

app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'VehicleHub API is running',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    routes: {
      auth: '/api/auth',
      vehicles: '/api/vehicles',
      admin: '/api/admin',
      priceEstimator: '/api/price-estimator'
    }
  });
});

// ============================================
// 404 HANDLER
// ============================================

// Handle 404 - Route not found
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
    error: 'Not Found'
  });
});

// ============================================
// ERROR HANDLING MIDDLEWARE
// ============================================

// Global error handler
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.stack);
  
  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map(e => e.message);
    return res.status(400).json({
      success: false,
      message: 'Validation Error',
      errors: errors
    });
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern)[0];
    return res.status(400).json({
      success: false,
      message: `Duplicate value for ${field}. Please use a unique value.`,
      field: field
    });
  }

  // JWT error
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      message: 'Invalid token. Please login again.',
      error: 'Unauthorized'
    });
  }

  // JWT expired
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      message: 'Token expired. Please login again.',
      error: 'Unauthorized'
    });
  }

  // Default error response
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

// ============================================
// START SERVER
// ============================================

const PORT = process.env.PORT || 5001;
const server = app.listen(PORT, () => {
  console.log('='.repeat(60));
  console.log('🚀 VehicleHub API Server');
  console.log('='.repeat(60));
  console.log(`📡 Server running on: http://localhost:${PORT}`);
  console.log(`🔗 Health check: http://localhost:${PORT}/api/health`);
  console.log(`📁 Serving uploads from: ${path.join(__dirname, 'uploads')}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`📦 MongoDB: ${mongoose.connection.readyState === 1 ? 'Connected ✅' : 'Disconnected ❌'}`);
  console.log('='.repeat(60));
  console.log('\n📋 Available Routes:');
  console.log(`   POST   /api/auth/signup       - User Signup`);
  console.log(`   POST   /api/auth/login        - User Login`);
  console.log(`   GET    /api/auth/me           - Get User Profile`);
  console.log(`   GET    /api/vehicles          - Get All Vehicles`);
  console.log(`   POST   /api/vehicles          - Create Vehicle`);
  console.log(`   PUT    /api/vehicles/:id      - Update Vehicle`);
  console.log(`   DELETE /api/vehicles/:id      - Delete Vehicle`);
  console.log(`   POST   /api/admin/login       - Admin Login`);
  console.log(`   GET    /api/admin/stats       - Admin Stats`);
  console.log(`   GET    /api/price-estimator/makes   - Get Vehicle Makes`);
  console.log(`   GET    /api/price-estimator/models/:make - Get Models`);
  console.log(`   POST   /api/price-estimator/estimate  - Estimate Price`);
  console.log('='.repeat(60));
});

// ============================================
// GRACEFUL SHUTDOWN
// ============================================

// Handle SIGTERM (termination signal)
process.on('SIGTERM', () => {
  console.log('📴 SIGTERM received. Shutting down gracefully...');
  server.close(() => {
    console.log('🛑 Server closed.');
    mongoose.connection.close(false, () => {
      console.log('📦 MongoDB connection closed.');
      process.exit(0);
    });
  });
});

// Handle SIGINT (Ctrl+C)
process.on('SIGINT', () => {
  console.log('📴 SIGINT received. Shutting down gracefully...');
  server.close(() => {
    console.log('🛑 Server closed.');
    mongoose.connection.close(false, () => {
      console.log('📦 MongoDB connection closed.');
      process.exit(0);
    });
  });
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  // Application specific logging, throwing an error, or other logic here
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  // Application specific logging, throwing an error, or other logic here
});

module.exports = app;