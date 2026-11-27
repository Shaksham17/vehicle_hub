const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const VehicleData = require('../models/VehicleData');
const pricePredictor = require('../services/pricePredictor');
const vehicleDataService = require('../services/vehicleDataService');

// ============================================
// GET VEHICLE MAKES
// ============================================

// @route   GET /api/price-estimator/makes
// @desc    Get all vehicle makes
// @access  Private
router.get('/makes', auth, async (req, res) => {
  try {
    const { type } = req.query;
    
    // Try to fetch from API first
    let makes = await vehicleDataService.fetchMakes(type);
    
    // If API fails or returns empty, use local data
    if (!makes || makes.length === 0) {
      const localMakes = vehicleDataService.getLocalMakes(type);
      makes = localMakes.map(name => ({ id: name, name }));
    }
    
    res.json({
      success: true,
      makes: makes
    });
  } catch (error) {
    console.error('Get makes error:', error);
    // Fallback to local data
    const localMakes = vehicleDataService.getLocalMakes(req.query.type);
    res.json({
      success: true,
      makes: localMakes.map(name => ({ id: name, name }))
    });
  }
});

// ============================================
// GET VEHICLE MODELS
// ============================================

// @route   GET /api/price-estimator/models/:make
// @desc    Get models for a specific make
// @access  Private
router.get('/models/:make', auth, async (req, res) => {
  try {
    const { make } = req.params;
    const { type } = req.query;
    
    // Try to fetch from API first
    let models = await vehicleDataService.fetchModels(make, type);
    
    // If API fails or returns empty, use local data
    if (!models || models.length === 0) {
      const localModels = vehicleDataService.getLocalModels(make);
      models = localModels.map(name => ({ id: name, name }));
    }
    
    res.json({
      success: true,
      models: models
    });
  } catch (error) {
    console.error('Get models error:', error);
    // Fallback to local data
    const localModels = vehicleDataService.getLocalModels(req.params.make);
    res.json({
      success: true,
      models: localModels.map(name => ({ id: name, name }))
    });
  }
});

// ============================================
// PRICE ESTIMATION
// ============================================

// @route   POST /api/price-estimator/estimate
// @desc    Get estimated price for a vehicle
// @access  Private
router.post('/estimate', auth, async (req, res) => {
  try {
    const { 
      type, 
      make, 
      model, 
      year, 
      mileage, 
      condition,
      engineSize,
      fuelType,
      transmission,
      color,
      ownerCount,
      isAccidentFree,
      insuranceValid,
      serviceHistory
    } = req.body;

    // Validate required fields
    if (!type || !make || !model || !year || !mileage) {
      return res.status(400).json({ 
        success: false,
        message: 'Please provide type, make, model, year, and mileage' 
      });
    }

    const currentYear = new Date().getFullYear();
    if (year > currentYear || year < 1900) {
      return res.status(400).json({ 
        success: false,
        message: 'Invalid year' 
      });
    }

    if (mileage < 0) {
      return res.status(400).json({ 
        success: false,
        message: 'Mileage cannot be negative' 
      });
    }

    // Get similar vehicles from database for comparison
    const similarVehicles = await VehicleData.find({
      type,
      make,
      model,
      year: { $gte: year - 5, $lte: year + 5 },
      price: { $exists: true }
    }).limit(10);

    // Predict price using the ML model
    const prediction = pricePredictor.predictPrice({
      type,
      make,
      model,
      year: parseInt(year),
      mileage: parseInt(mileage),
      condition: condition || 'good',
      engineSize: engineSize ? parseFloat(engineSize) : null,
      fuelType: fuelType || null,
      transmission: transmission || null,
      color: color || null,
      ownerCount: ownerCount || 1,
      isAccidentFree: isAccidentFree !== undefined ? isAccidentFree : true,
      insuranceValid: insuranceValid !== undefined ? insuranceValid : true,
      serviceHistory: serviceHistory !== undefined ? serviceHistory : true
    });

    // Calculate market comparison
    const avgPrice = similarVehicles.length > 0 
      ? similarVehicles.reduce((sum, v) => sum + v.price, 0) / similarVehicles.length 
      : null;

    // Determine demand based on price comparison
    let demand = 'Medium';
    if (avgPrice) {
      if (prediction.price > avgPrice * 1.1) demand = 'High';
      else if (prediction.price < avgPrice * 0.9) demand = 'Low';
    }

    // Prepare response
    const response = {
      success: true,
      estimatedPrice: prediction.price,
      confidence: prediction.confidence,
      priceRange: prediction.range,
      breakdown: {
        basePrice: pricePredictor.basePrices[type] || 500000,
        ageDepreciation: prediction.factors.mileageDeduction || 0,
        conditionBonus: Math.round(prediction.price * ((prediction.factors.conditionFactor || 1) - 1)),
        brandBonus: Math.round(prediction.price * ((prediction.factors.brandMultiplier || 1) - 1)),
        modelBonus: Math.round(prediction.price * ((prediction.factors.modelFactor || 1) - 1)),
        finalPrice: prediction.price
      },
      marketComparison: {
        description: similarVehicles.length > 0 
          ? `Based on ${similarVehicles.length} similar ${make} ${model} listings` 
          : 'Based on general market data',
        averagePrice: avgPrice,
        demand: demand,
        marketTrend: 'Stable',
        similarCount: similarVehicles.length
      },
      factors: {
        age: currentYear - year,
        make: make,
        model: model,
        condition: condition || 'good',
        mileage: parseInt(mileage)
      }
    };

    // Add similar vehicles data if available
    if (similarVehicles.length > 0) {
      response.similarVehicles = similarVehicles.map(v => ({
        year: v.year,
        mileage: v.mileage,
        price: v.price,
        condition: v.condition || 'good'
      }));
    }

    res.json(response);

  } catch (error) {
    console.error('Price estimation error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Error estimating price',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// ============================================
// TRAIN MODEL WITH NEW DATA
// ============================================

// @route   POST /api/price-estimator/train
// @desc    Add vehicle data for training (Admin only)
// @access  Private (Admin+)
router.post('/train', auth, async (req, res) => {
  try {
    const { vehicles } = req.body;
    
    if (!vehicles || !Array.isArray(vehicles)) {
      return res.status(400).json({ 
        success: false,
        message: 'Please provide an array of vehicles' 
      });
    }

    if (vehicles.length === 0) {
      return res.status(400).json({ 
        success: false,
        message: 'Vehicles array cannot be empty' 
      });
    }

    const results = [];
    const errors = [];

    for (let i = 0; i < vehicles.length; i++) {
      try {
        const vehicle = vehicles[i];
        
        // Validate required fields
        if (!vehicle.make || !vehicle.model || !vehicle.type || !vehicle.year || !vehicle.price || !vehicle.mileage) {
          errors.push({
            index: i,
            vehicle: vehicle,
            error: 'Missing required fields: make, model, type, year, price, mileage'
          });
          continue;
        }

        const newVehicle = new VehicleData(vehicle);
        await newVehicle.save();
        results.push(newVehicle);
      } catch (error) {
        errors.push({
          index: i,
          vehicle: vehicles[i],
          error: error.message
        });
      }
    }

    res.json({
      success: true,
      message: `${results.length} vehicles added to training data`,
      added: results.length,
      errors: errors.length > 0 ? errors : undefined,
      vehicles: results
    });
  } catch (error) {
    console.error('Train model error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Error training model',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// ============================================
// GET VEHICLE DATA FOR TRAINING
// ============================================

// @route   GET /api/price-estimator/training-data
// @desc    Get all training data (Admin only)
// @access  Private (Admin+)
router.get('/training-data', auth, async (req, res) => {
  try {
    const { page = 1, limit = 50, make, model, type } = req.query;
    const skip = (page - 1) * limit;

    const query = {};
    if (make) query.make = make;
    if (model) query.model = model;
    if (type) query.type = type;

    const vehicles = await VehicleData.find(query)
      .skip(parseInt(skip))
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await VehicleData.countDocuments(query);

    res.json({
      success: true,
      vehicles,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('Get training data error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Error fetching training data' 
    });
  }
});

// ============================================
// DELETE TRAINING DATA
// ============================================

// @route   DELETE /api/price-estimator/training-data/:id
// @desc    Delete training data (Admin only)
// @access  Private (Admin+)
router.delete('/training-data/:id', auth, async (req, res) => {
  try {
    const vehicle = await VehicleData.findByIdAndDelete(req.params.id);
    
    if (!vehicle) {
      return res.status(404).json({ 
        success: false,
        message: 'Vehicle data not found' 
      });
    }

    res.json({
      success: true,
      message: 'Vehicle data deleted successfully'
    });
  } catch (error) {
    console.error('Delete training data error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Error deleting training data' 
    });
  }
});

// ============================================
// GET VEHICLE STATISTICS
// ============================================

// @route   GET /api/price-estimator/stats
// @desc    Get vehicle statistics for price estimation
// @access  Private
router.get('/stats', auth, async (req, res) => {
  try {
    const { type, make } = req.query;

    const query = {};
    if (type) query.type = type;
    if (make) query.make = make;

    const stats = await VehicleData.aggregate([
      { $match: query },
      {
        $group: {
          _id: null,
          avgPrice: { $avg: '$price' },
          minPrice: { $min: '$price' },
          maxPrice: { $max: '$price' },
          avgMileage: { $avg: '$mileage' },
          avgYear: { $avg: '$year' },
          count: { $sum: 1 }
        }
      }
    ]);

    // Get price distribution by condition
    const conditionStats = await VehicleData.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$condition',
          avgPrice: { $avg: '$price' },
          count: { $sum: 1 }
        }
      }
    ]);

    // Get price distribution by year
    const yearStats = await VehicleData.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$year',
          avgPrice: { $avg: '$price' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: -1 } },
      { $limit: 10 }
    ]);

    res.json({
      success: true,
      stats: stats[0] || null,
      conditionStats,
      yearStats,
      totalVehicles: await VehicleData.countDocuments(query)
    });
  } catch (error) {
    console.error('Get vehicle stats error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Error fetching vehicle statistics' 
    });
  }
});

// ============================================
// HEALTH CHECK
// ============================================

// @route   GET /api/price-estimator/health
// @desc    Health check for price estimator
// @access  Public
router.get('/health', (req, res) => {
  res.json({
    success: true,
    status: 'OK',
    message: 'Price Estimator API is running',
    timestamp: new Date().toISOString()
  });
});

module.exports = router;