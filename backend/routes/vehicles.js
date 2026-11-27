const express = require('express');
const router = express.Router();
const Vehicle = require('../models/Vehicle');
const auth = require('../middleware/auth');
const { upload } = require('../config/upload');

// ============================================
// PUBLIC ROUTES (Only shows approved vehicles)
// ============================================

// @route   GET /api/vehicles
// @desc    Get all APPROVED vehicles with filters and pagination
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { type, minPrice, maxPrice, year, minMileage, maxMileage, search, page = 1, limit = 12 } = req.query;

    // Build filter object - ONLY show approved vehicles
    const filter = { status: 'approved' };
    
    if (type) filter.type = type;
    if (year) filter.year = parseInt(year);
    
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = parseInt(minPrice);
      if (maxPrice) filter.price.$lte = parseInt(maxPrice);
    }
    
    if (minMileage || maxMileage) {
      filter.mileage = {};
      if (minMileage) filter.mileage.$gte = parseInt(minMileage);
      if (maxMileage) filter.mileage.$lte = parseInt(maxMileage);
    }
    
    if (search) {
      filter.$text = { $search: search };
    }

    // Pagination
    const skip = (page - 1) * limit;
    const total = await Vehicle.countDocuments(filter);

    const vehicles = await Vehicle.find(filter)
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      vehicles,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    console.error('Get vehicles error:', error);
    res.status(500).json({ message: 'Error fetching vehicles' });
  }
});

// @route   GET /api/vehicles/:id
// @desc    Get single vehicle by ID (only if approved or owner)
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id).populate('userId', 'name email');
    
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    // Only show if approved OR if the requester is the owner
    const token = req.header('Authorization')?.replace('Bearer ', '');
    let isOwner = false;
    
    if (token) {
      try {
        const jwt = require('jsonwebtoken');
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        isOwner = vehicle.userId._id.toString() === decoded.userId;
      } catch (error) {
        // Token invalid, continue as guest
      }
    }

    if (vehicle.status !== 'approved' && !isOwner) {
      return res.status(403).json({ 
        message: 'This vehicle is not yet available. It is under verification.',
        status: vehicle.status
      });
    }

    res.json(vehicle);
  } catch (error) {
    console.error('Get vehicle error:', error);
    res.status(500).json({ message: 'Error fetching vehicle' });
  }
});

// ============================================
// USER ROUTES (For logged-in users)
// ============================================

// @route   POST /api/vehicles
// @desc    Create a new vehicle listing (Pending approval)
// @access  Private
router.post('/', auth, upload.array('images', 10), async (req, res) => {
  try {
    const { title, type, price, year, mileage, location, description } = req.body;

    // Validate required fields
    if (!title || !type || !price || !year || !mileage || !location || !description) {
      return res.status(400).json({ message: 'All required fields must be provided' });
    }

    // Get image URLs from uploaded files
    const imageUrls = req.files ? req.files.map(file => {
      return `http://localhost:${process.env.PORT || 5001}/uploads/${file.filename}`;
    }) : [];

    const vehicle = new Vehicle({
      title,
      type,
      price: Number(price),
      year: Number(year),
      mileage: Number(mileage),
      location,
      images: imageUrls,
      description,
      userId: req.user._id,
      status: 'pending' // Set to pending by default
    });

    await vehicle.save();
    res.status(201).json({
      success: true,
      message: 'Vehicle submitted for verification. You will be notified once approved.',
      vehicle
    });
  } catch (error) {
    console.error('Create vehicle error:', error);
    res.status(500).json({ message: 'Error creating vehicle' });
  }
});

// @route   GET /api/vehicles/user/my-vehicles
// @desc    Get current user's vehicles (all statuses)
// @access  Private
router.get('/user/my-vehicles', auth, async (req, res) => {
  try {
    const vehicles = await Vehicle.find({ userId: req.user._id })
      .sort({ createdAt: -1 });
    res.json(vehicles);
  } catch (error) {
    console.error('Get user vehicles error:', error);
    res.status(500).json({ message: 'Error fetching your vehicles' });
  }
});

// @route   GET /api/vehicles/user/pending
// @desc    Get current user's pending vehicles
// @access  Private
router.get('/user/pending', auth, async (req, res) => {
  try {
    const vehicles = await Vehicle.find({ 
      userId: req.user._id,
      status: 'pending'
    }).sort({ createdAt: -1 });
    res.json(vehicles);
  } catch (error) {
    console.error('Get pending vehicles error:', error);
    res.status(500).json({ message: 'Error fetching pending vehicles' });
  }
});

// @route   PUT /api/vehicles/:id
// @desc    Update a vehicle listing (Only if not approved yet)
// @access  Private (Owner only)
router.put('/:id', auth, upload.array('images', 10), async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    // Check ownership
    if (vehicle.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Unauthorized: You can only edit your own vehicles' });
    }

    // Check if already approved
    if (vehicle.status === 'approved') {
      return res.status(400).json({ 
        message: 'This vehicle is already approved and cannot be edited. Please contact admin.'
      });
    }

    // Prepare update data
    const updateData = { ...req.body };
    
    // Handle numeric fields
    if (updateData.price) updateData.price = Number(updateData.price);
    if (updateData.year) updateData.year = Number(updateData.year);
    if (updateData.mileage) updateData.mileage = Number(updateData.mileage);

    // Handle new images
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map(file => {
        return `http://localhost:${process.env.PORT || 5001}/uploads/${file.filename}`;
      });
      
      if (req.body.keepExistingImages === 'true') {
        updateData.images = [...vehicle.images, ...newImages];
      } else {
        updateData.images = newImages;
      }
    }

    // Reset status to pending if it was rejected
    if (vehicle.status === 'rejected') {
      updateData.status = 'pending';
      updateData.rejectionReason = null;
    }

    const updatedVehicle = await Vehicle.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Vehicle updated successfully. It will be re-submitted for verification.',
      vehicle: updatedVehicle
    });
  } catch (error) {
    console.error('Update vehicle error:', error);
    res.status(500).json({ message: 'Error updating vehicle' });
  }
});

// @route   DELETE /api/vehicles/:id
// @desc    Delete a vehicle listing
// @access  Private (Owner only)
router.delete('/:id', auth, async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    // Check ownership
    if (vehicle.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Unauthorized: You can only delete your own vehicles' });
    }

    await vehicle.deleteOne();
    res.json({ message: 'Vehicle deleted successfully' });
  } catch (error) {
    console.error('Delete vehicle error:', error);
    res.status(500).json({ message: 'Error deleting vehicle' });
  }
});

module.exports = router;