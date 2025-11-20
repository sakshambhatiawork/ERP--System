const StockMovement = require('../models/StockMovement');
const Product = require('../models/Product');
const ProductLocation = require('../models/ProductLocation');
const Location = require('../models/Location');

// @desc    Get all stock movements
// @route   GET /api/stock-movements
// @access  Public
const getAllMovements = async (req, res) => {
  try {
    const { type, status, productId, location } = req.query;
    
    let query = {};
    if (type) query.type = type;
    if (status) query.status = status;
    if (productId) query.product = productId;
    if (location) {
      query.$or = [
        { fromLocation: location },
        { toLocation: location },
      ];
    }
    
    const movements = await StockMovement.find(query)
      .populate('product', 'name sku category')
      .populate('performedBy', 'name email')
      .sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      count: movements.length,
      data: movements,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching stock movements',
      error: error.message,
    });
  }
};

// @desc    Create stock transfer
// @route   POST /api/stock-movements/transfer
// @access  Private
const createTransfer = async (req, res) => {
  try {
    const { product: productId, fromLocation, toLocation, quantity, reason, notes } = req.body;
    
    // Validate product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }
    
    // Check if product has inventory at fromLocation
    const fromLocationInventory = await ProductLocation.findOne({
      product: productId,
      location: fromLocation,
    });
    
    if (!fromLocationInventory) {
      return res.status(400).json({
        success: false,
        message: `Product not found at ${fromLocation}`,
      });
    }
    
    // Check sufficient quantity at source location
    if (fromLocationInventory.quantity < quantity) {
      return res.status(400).json({
        success: false,
        message: `Insufficient quantity at ${fromLocation}. Available: ${fromLocationInventory.quantity}, Requested: ${quantity}`,
      });
    }
    
    // Create movement record
    const movement = await StockMovement.create({
      product: productId,
      type: 'transfer',
      fromLocation,
      toLocation,
      quantity,
      reason,
      notes,
      performedBy: req.user ? req.user.id : null,
      status: 'pending',
    });
    
    res.status(201).json({
      success: true,
      message: 'Transfer initiated successfully',
      data: movement,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Error creating transfer',
      error: error.message,
    });
  }
};

// @desc    Complete stock transfer
// @route   PUT /api/stock-movements/:id/complete
// @access  Private
const completeTransfer = async (req, res) => {
  try {
    const movement = await StockMovement.findById(req.params.id).populate('product');
    
    if (!movement) {
      return res.status(404).json({
        success: false,
        message: 'Movement not found',
      });
    }
    
    if (movement.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Transfer already completed',
      });
    }
    
    if (movement.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Cannot complete a cancelled transfer',
      });
    }
    
    // Deduct from source location
    const fromLocationInventory = await ProductLocation.findOne({
      product: movement.product._id,
      location: movement.fromLocation,
    });
    
    if (!fromLocationInventory || fromLocationInventory.quantity < movement.quantity) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient quantity at source location',
      });
    }
    
    fromLocationInventory.quantity -= movement.quantity;
    fromLocationInventory.lastUpdated = new Date();
    await fromLocationInventory.save();
    
    // Add to destination location
    let toLocationInventory = await ProductLocation.findOne({
      product: movement.product._id,
      location: movement.toLocation,
    });
    
    if (toLocationInventory) {
      toLocationInventory.quantity += movement.quantity;
      toLocationInventory.lastUpdated = new Date();
      await toLocationInventory.save();
    } else {
      await ProductLocation.create({
        product: movement.product._id,
        location: movement.toLocation,
        quantity: movement.quantity,
      });
    }
    
    // Update total product quantity and primary location if needed
    const product = await Product.findById(movement.product._id);
    if (product) {
      // Calculate total quantity across all locations
      const allLocations = await ProductLocation.find({ product: product._id });
      product.quantity = allLocations.reduce((sum, loc) => sum + loc.quantity, 0);
      
      // Set primary location to the one with most stock
      const primaryLocation = allLocations.reduce((max, loc) => 
        loc.quantity > max.quantity ? loc : max
      );
      product.location = primaryLocation.location;
      
      await product.save();
    }
    
    // Update Location currentStock
    await updateLocationStock(movement.fromLocation);
    await updateLocationStock(movement.toLocation);
    
    // Update movement status
    movement.status = 'completed';
    await movement.save();
    
    res.status(200).json({
      success: true,
      message: 'Transfer completed successfully',
      data: movement,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Error completing transfer',
      error: error.message,
    });
  }
};

// Helper function to update location's current stock
const updateLocationStock = async (locationName) => {
  const location = await Location.findOne({ name: locationName });
  if (location) {
    const locationInventory = await ProductLocation.find({ location: locationName });
    location.currentStock = locationInventory.reduce((sum, inv) => sum + inv.quantity, 0);
    await location.save();
  }
};

// @desc    Cancel stock transfer
// @route   PUT /api/stock-movements/:id/cancel
// @access  Private
const cancelTransfer = async (req, res) => {
  try {
    const movement = await StockMovement.findById(req.params.id);
    
    if (!movement) {
      return res.status(404).json({
        success: false,
        message: 'Movement not found',
      });
    }
    
    if (movement.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel completed transfer',
      });
    }
    
    movement.status = 'cancelled';
    await movement.save();
    
    res.status(200).json({
      success: true,
      message: 'Transfer cancelled successfully',
      data: movement,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Error cancelling transfer',
      error: error.message,
    });
  }
};

module.exports = {
  getAllMovements,
  createTransfer,
  completeTransfer,
  cancelTransfer,
};
