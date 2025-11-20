const express = require('express');
const router = express.Router();
const ProductLocation = require('../models/ProductLocation');
const Product = require('../models/Product');

// @desc    Get all product locations
// @route   GET /api/product-locations
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { product, location } = req.query;
    
    let query = {};
    if (product) query.product = product;
    if (location) query.location = location;
    
    const productLocations = await ProductLocation.find(query)
      .populate('product', 'name sku barcode category')
      .sort({ location: 1, 'product.name': 1 });
    
    res.status(200).json({
      success: true,
      count: productLocations.length,
      data: productLocations,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching product locations',
      error: error.message,
    });
  }
});

// @desc    Get product locations for a specific product
// @route   GET /api/product-locations/product/:productId
// @access  Public
router.get('/product/:productId', async (req, res) => {
  try {
    const productLocations = await ProductLocation.find({
      product: req.params.productId,
    }).sort({ quantity: -1 });
    
    const product = await Product.findById(req.params.productId);
    
    res.status(200).json({
      success: true,
      product: {
        _id: product._id,
        name: product.name,
        sku: product.sku,
        totalQuantity: product.quantity,
      },
      locations: productLocations,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching product locations',
      error: error.message,
    });
  }
});

// @desc    Get all products at a specific location
// @route   GET /api/product-locations/location/:locationName
// @access  Public
router.get('/location/:locationName', async (req, res) => {
  try {
    const productLocations = await ProductLocation.find({
      location: req.params.locationName,
    }).populate('product', 'name sku barcode category price');
    
    const totalItems = productLocations.length;
    const totalQuantity = productLocations.reduce((sum, pl) => sum + pl.quantity, 0);
    const totalValue = productLocations.reduce((sum, pl) => {
      return sum + (pl.product.price * pl.quantity);
    }, 0);
    
    res.status(200).json({
      success: true,
      location: req.params.locationName,
      summary: {
        totalItems,
        totalQuantity,
        totalValue: totalValue.toFixed(2),
      },
      products: productLocations,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching location inventory',
      error: error.message,
    });
  }
});

module.exports = router;
