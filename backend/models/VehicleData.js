const mongoose = require('mongoose');

const vehicleDataSchema = new mongoose.Schema({
  make: {
    type: String,
    required: true,
    trim: true
  },
  model: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['car', 'bike', 'truck'],
    required: true
  },
  year: {
    type: Number,
    required: true
  },
  price: {
    type: Number,
    required: true
  },
  mileage: {
    type: Number,
    required: true
  },
  condition: {
    type: String,
    enum: ['excellent', 'good', 'fair', 'poor'],
    default: 'good'
  },
  engineSize: {
    type: Number,
    default: null
  },
  fuelType: {
    type: String,
    enum: ['petrol', 'diesel', 'electric', 'hybrid', 'cng'],
    default: null
  },
  transmission: {
    type: String,
    enum: ['manual', 'automatic', 'cvt', 'semi-automatic'],
    default: null
  },
  color: {
    type: String,
    default: null
  },
  ownerCount: {
    type: Number,
    default: 1
  },
  isAccidentFree: {
    type: Boolean,
    default: true
  },
  insuranceValid: {
    type: Boolean,
    default: true
  },
  serviceHistory: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes for faster queries
vehicleDataSchema.index({ make: 1, model: 1, type: 1 });
vehicleDataSchema.index({ year: -1, price: -1 });

module.exports = mongoose.model('VehicleData', vehicleDataSchema);