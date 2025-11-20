const Location = require('../models/Location');
const Product = require('../models/Product');
const ProductLocation = require('../models/ProductLocation');

// @desc    Get all locations
// @route   GET /api/locations
// @access  Public
const getAllLocations = async (req, res) => {
  try {
    const { type, isActive } = req.query;
    
    let query = {};
    if (type) query.type = type;
    if (isActive !== undefined) query.isActive = isActive === 'true';
    
    const locations = await Location.find(query).sort({ name: 1 });
    
    // Calculate current stock for each location from ProductLocation records
    const locationsWithStock = await Promise.all(
      locations.map(async (location) => {
        const productLocations = await ProductLocation.find({ location: location.name });
        const totalStock = productLocations.reduce((sum, pl) => sum + pl.quantity, 0);
        
        // Update the location's currentStock
        location.currentStock = totalStock;
        await location.save();
        
        return location.toObject({ virtuals: true });
      })
    );
    
    res.status(200).json({
      success: true,
      count: locationsWithStock.length,
      data: locationsWithStock,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching locations',
      error: error.message,
    });
  }
};

// @desc    Get single location
// @route   GET /api/locations/:id
// @access  Public
const getLocationById = async (req, res) => {
  try {
    const location = await Location.findById(req.params.id);
    
    if (!location) {
      return res.status(404).json({
        success: false,
        message: 'Location not found',
      });
    }
    
    // Calculate current stock from ProductLocation records
    const productLocations = await ProductLocation.find({ location: location.name });
    const totalStock = productLocations.reduce((sum, pl) => sum + pl.quantity, 0);
    location.currentStock = totalStock;
    await location.save();
    
    res.status(200).json({
      success: true,
      data: location.toObject({ virtuals: true }),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching location',
      error: error.message,
    });
  }
};

// @desc    Create new location
// @route   POST /api/locations
// @access  Private
const createLocation = async (req, res) => {
  try {
    const location = await Location.create(req.body);
    
    res.status(201).json({
      success: true,
      message: 'Location created successfully',
      data: location,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Error creating location',
      error: error.message,
    });
  }
};

// @desc    Update location
// @route   PUT /api/locations/:id
// @access  Private
const updateLocation = async (req, res) => {
  try {
    const location = await Location.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );
    
    if (!location) {
      return res.status(404).json({
        success: false,
        message: 'Location not found',
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Location updated successfully',
      data: location,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Error updating location',
      error: error.message,
    });
  }
};

// @desc    Delete location
// @route   DELETE /api/locations/:id
// @access  Private
const deleteLocation = async (req, res) => {
  try {
    const location = await Location.findByIdAndDelete(req.params.id);
    
    if (!location) {
      return res.status(404).json({
        success: false,
        message: 'Location not found',
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Location deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting location',
      error: error.message,
    });
  }
};

module.exports = {
  getAllLocations,
  getLocationById,
  createLocation,
  updateLocation,
  deleteLocation,
};
