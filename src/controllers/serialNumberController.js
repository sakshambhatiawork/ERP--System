const SerialNumber = require('../models/SerialNumber');
const Product = require('../models/Product');
const WarrantyClaim = require('../models/WarrantyClaim');

// @desc    Get all serial numbers with filters
// @route   GET /api/serial-numbers
// @access  Public
const getAllSerialNumbers = async (req, res) => {
  try {
    const { product, status, location, warrantyStatus, search } = req.query;

    let query = { isActive: true }; // Only fetch active serial numbers

    if (product) query.product = product;
    if (status) query.status = status;
    if (location) query.location = location;
    if (search) {
      query.$or = [
        { serialNumber: { $regex: search, $options: 'i' } },
        { imei: { $regex: search, $options: 'i' } },
      ];
    }

    const serialNumbers = await SerialNumber.find(query)
      .populate('product', 'name category sku')
      .populate('sale', 'saleId totalAmount')
      .sort({ createdAt: -1 });

    // Convert to JSON to include virtuals
    const serialsWithVirtuals = serialNumbers.map(serial => {
      const serialObj = serial.toObject({ virtuals: true });
      return serialObj;
    });

    // Filter by warranty status if provided
    let filteredSerials = serialsWithVirtuals;
    if (warrantyStatus) {
      filteredSerials = serialsWithVirtuals.filter(
        (serial) => serial.warrantyStatus === warrantyStatus
      );
    }

    res.status(200).json({
      success: true,
      count: filteredSerials.length,
      data: filteredSerials,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching serial numbers',
      error: error.message,
    });
  }
};

// @desc    Get single serial number by ID
// @route   GET /api/serial-numbers/:id
// @access  Public
const getSerialNumberById = async (req, res) => {
  try {
    const serialNumber = await SerialNumber.findById(req.params.id)
      .populate('product', 'name category sku price')
      .populate('sale');

    if (!serialNumber) {
      return res.status(404).json({
        success: false,
        message: 'Serial number not found',
      });
    }

    // Get warranty claims for this serial number
    const warrantyClaims = await WarrantyClaim.find({
      serialNumber: serialNumber._id,
    }).sort({ claimDate: -1 });

    res.status(200).json({
      success: true,
      data: {
        serialNumber,
        warrantyClaims,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching serial number',
      error: error.message,
    });
  }
};

// @desc    Search serial number by serial/IMEI
// @route   GET /api/serial-numbers/search/:query
// @access  Public
const searchSerialNumber = async (req, res) => {
  try {
    const { query } = req.params;

    const serialNumber = await SerialNumber.findOne({
      $or: [
        { serialNumber: query.toUpperCase() },
        { imei: query.toUpperCase() },
      ],
      isActive: true, // Only search active serial numbers
    })
      .populate('product', 'name category sku price')
      .populate('sale');

    if (!serialNumber) {
      return res.status(404).json({
        success: false,
        message: 'Serial number not found',
      });
    }

    // Get warranty claims
    const warrantyClaims = await WarrantyClaim.find({
      serialNumber: serialNumber._id,
    }).sort({ claimDate: -1 });

    res.status(200).json({
      success: true,
      data: {
        serialNumber: serialNumber.toObject({ virtuals: true }),
        warrantyClaims,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error searching serial number',
      error: error.message,
    });
  }
};

// @desc    Create new serial number(s)
// @route   POST /api/serial-numbers
// @access  Public
const createSerialNumbers = async (req, res) => {
  try {
    const { serialNumbers } = req.body;

    if (!serialNumbers || !Array.isArray(serialNumbers)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an array of serial numbers',
      });
    }

    // Validate product exists
    const productId = serialNumbers[0]?.product;
    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    if (!product.isSerialTracked) {
      return res.status(400).json({
        success: false,
        message: 'This product is not configured for serial number tracking',
      });
    }

    // Set warranty period from product if not provided and calculate warranty end date
    const serialsToCreate = serialNumbers.map((serial) => {
      const warrantyPeriodMonths = serial.warrantyPeriodMonths || product.warrantyPeriodMonths || 12;
      const warrantyStartDate = serial.warrantyStartDate || new Date();
      const warrantyEndDate = new Date(warrantyStartDate);
      warrantyEndDate.setMonth(warrantyEndDate.getMonth() + warrantyPeriodMonths);

      return {
        ...serial,
        warrantyPeriodMonths,
        warrantyStartDate,
        warrantyEndDate,
      };
    });

    const createdSerials = await SerialNumber.insertMany(serialsToCreate);

    // Fetch the created serials with populate to include virtuals
    const serialsWithVirtuals = await SerialNumber.find({
      _id: { $in: createdSerials.map(s => s._id) }
    })
    .populate('product', 'name category sku')
    .lean({ virtuals: true });

    res.status(201).json({
      success: true,
      count: serialsWithVirtuals.length,
      data: serialsWithVirtuals,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Duplicate serial number detected',
        error: error.message,
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error creating serial numbers',
      error: error.message,
    });
  }
};

// @desc    Update serial number
// @route   PUT /api/serial-numbers/:id
// @access  Public
const updateSerialNumber = async (req, res) => {
  try {
    const serialNumber = await SerialNumber.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('product', 'name category sku');

    if (!serialNumber) {
      return res.status(404).json({
        success: false,
        message: 'Serial number not found',
      });
    }

    res.status(200).json({
      success: true,
      data: serialNumber,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating serial number',
      error: error.message,
    });
  }
};

// @desc    Mark serial number as sold
// @route   PUT /api/serial-numbers/:id/sell
// @access  Public
const markAsSold = async (req, res) => {
  try {
    const { saleId, customer } = req.body;

    const serialNumber = await SerialNumber.findById(req.params.id);

    if (!serialNumber) {
      return res.status(404).json({
        success: false,
        message: 'Serial number not found',
      });
    }

    if (serialNumber.status !== 'in_stock') {
      return res.status(400).json({
        success: false,
        message: `Serial number is currently ${serialNumber.status} and cannot be sold`,
      });
    }

    serialNumber.status = 'sold';
    serialNumber.saleDate = new Date();
    serialNumber.sale = saleId;
    serialNumber.customer = customer;

    await serialNumber.save();

    res.status(200).json({
      success: true,
      data: serialNumber,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error marking serial number as sold',
      error: error.message,
    });
  }
};

// @desc    Add repair history
// @route   POST /api/serial-numbers/:id/repair
// @access  Public
const addRepairHistory = async (req, res) => {
  try {
    const { issue, resolution, cost, repairedBy } = req.body;

    const serialNumber = await SerialNumber.findById(req.params.id);

    if (!serialNumber) {
      return res.status(404).json({
        success: false,
        message: 'Serial number not found',
      });
    }

    serialNumber.repairHistory.push({
      date: new Date(),
      issue,
      resolution,
      cost,
      repairedBy,
    });

    serialNumber.status = 'in_repair';
    await serialNumber.save();

    res.status(200).json({
      success: true,
      data: serialNumber,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error adding repair history',
      error: error.message,
    });
  }
};

// @desc    Get serial numbers expiring soon
// @route   GET /api/serial-numbers/warranty/expiring
// @access  Public
const getExpiringWarranties = async (req, res) => {
  try {
    const { days = 30 } = req.query;

    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + parseInt(days));

    const serialNumbers = await SerialNumber.find({
      warrantyEndDate: {
        $gte: new Date(),
        $lte: futureDate,
      },
      status: { $in: ['in_stock', 'sold'] },
    })
      .populate('product', 'name category sku')
      .sort({ warrantyEndDate: 1 });

    res.status(200).json({
      success: true,
      count: serialNumbers.length,
      data: serialNumbers,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching expiring warranties',
      error: error.message,
    });
  }
};

// @desc    Get available serial numbers for a product
// @route   GET /api/serial-numbers/product/:productId/available
// @access  Public
const getAvailableSerials = async (req, res) => {
  try {
    const { productId } = req.params;
    const { location } = req.query;

    let query = {
      product: productId,
      status: 'in_stock',
      isActive: true,
    };

    if (location) {
      query.location = location;
    }

    const serialNumbers = await SerialNumber.find(query).sort({
      serialNumber: 1,
    });

    // Convert to JSON to include virtuals
    const serialsWithVirtuals = serialNumbers.map(serial => serial.toObject({ virtuals: true }));

    res.status(200).json({
      success: true,
      count: serialsWithVirtuals.length,
      data: serialsWithVirtuals,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching available serial numbers',
      error: error.message,
    });
  }
};

// @desc    Delete serial number
// @route   DELETE /api/serial-numbers/:id
// @access  Public
const deleteSerialNumber = async (req, res) => {
  try {
    const serialNumber = await SerialNumber.findById(req.params.id);

    if (!serialNumber) {
      return res.status(404).json({
        success: false,
        message: 'Serial number not found',
      });
    }

    // Soft delete
    serialNumber.isActive = false;
    await serialNumber.save();

    res.status(200).json({
      success: true,
      message: 'Serial number deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting serial number',
      error: error.message,
    });
  }
};

module.exports = {
  getAllSerialNumbers,
  getSerialNumberById,
  searchSerialNumber,
  createSerialNumbers,
  updateSerialNumber,
  markAsSold,
  addRepairHistory,
  getExpiringWarranties,
  getAvailableSerials,
  deleteSerialNumber,
};
