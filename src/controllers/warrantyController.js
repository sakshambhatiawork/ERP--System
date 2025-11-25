const WarrantyClaim = require('../models/WarrantyClaim');
const SerialNumber = require('../models/SerialNumber');
const Product = require('../models/Product');

// @desc    Get all warranty claims with filters
// @route   GET /api/warranty-claims
// @access  Public
const getAllWarrantyClaims = async (req, res) => {
  try {
    const { status, priority, product, serialNumber, search } = req.query;

    let query = {};

    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (product) query.product = product;
    if (serialNumber) query.serialNumber = serialNumber;
    if (search) {
      query.$or = [
        { claimNumber: { $regex: search, $options: 'i' } },
        { 'customer.name': { $regex: search, $options: 'i' } },
        { 'customer.email': { $regex: search, $options: 'i' } },
      ];
    }

    const claims = await WarrantyClaim.find(query)
      .populate('product', 'name category sku')
      .populate('serialNumber', 'serialNumber imei')
      .populate('replacementProduct', 'name sku')
      .sort({ claimDate: -1 });

    res.status(200).json({
      success: true,
      count: claims.length,
      data: claims,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching warranty claims',
      error: error.message,
    });
  }
};

// @desc    Get single warranty claim
// @route   GET /api/warranty-claims/:id
// @access  Public
const getWarrantyClaimById = async (req, res) => {
  try {
    const claim = await WarrantyClaim.findById(req.params.id)
      .populate('product', 'name category sku price')
      .populate('serialNumber')
      .populate('replacementProduct', 'name sku')
      .populate('replacementSerialNumber', 'serialNumber');

    if (!claim) {
      return res.status(404).json({
        success: false,
        message: 'Warranty claim not found',
      });
    }

    res.status(200).json({
      success: true,
      data: claim,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching warranty claim',
      error: error.message,
    });
  }
};

// @desc    Search warranty claim by claim number
// @route   GET /api/warranty-claims/search/:claimNumber
// @access  Public
const searchWarrantyClaim = async (req, res) => {
  try {
    const { claimNumber } = req.params;

    const claim = await WarrantyClaim.findOne({ claimNumber })
      .populate('product', 'name category sku price')
      .populate('serialNumber')
      .populate('replacementProduct', 'name sku');

    if (!claim) {
      return res.status(404).json({
        success: false,
        message: 'Warranty claim not found',
      });
    }

    res.status(200).json({
      success: true,
      data: claim,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error searching warranty claim',
      error: error.message,
    });
  }
};

// @desc    Create new warranty claim
// @route   POST /api/warranty-claims
// @access  Public
const createWarrantyClaim = async (req, res) => {
  try {
    const { serialNumberId, customer, issueType, issueDescription, priority } =
      req.body;

    // Validate serial number exists
    const serialNumber = await SerialNumber.findById(serialNumberId).populate(
      'product'
    );

    if (!serialNumber) {
      return res.status(404).json({
        success: false,
        message: 'Serial number not found',
      });
    }

    // Check if warranty is still valid
    if (serialNumber.warrantyStatus === 'expired') {
      return res.status(400).json({
        success: false,
        message: 'Warranty has expired for this serial number',
      });
    }

    if (serialNumber.warrantyStatus === 'no_warranty') {
      return res.status(400).json({
        success: false,
        message: 'No warranty information available for this serial number',
      });
    }

    // Create warranty claim
    const claim = await WarrantyClaim.create({
      serialNumber: serialNumberId,
      product: serialNumber.product._id,
      customer,
      issueType,
      issueDescription,
      priority: priority || 'medium',
    });

    // Update serial number status
    serialNumber.status = 'warranty_claim';
    await serialNumber.save();

    const populatedClaim = await WarrantyClaim.findById(claim._id)
      .populate('product', 'name category sku')
      .populate('serialNumber', 'serialNumber imei');

    res.status(201).json({
      success: true,
      data: populatedClaim,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating warranty claim',
      error: error.message,
    });
  }
};

// @desc    Update warranty claim
// @route   PUT /api/warranty-claims/:id
// @access  Public
const updateWarrantyClaim = async (req, res) => {
  try {
    const claim = await WarrantyClaim.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
      .populate('product', 'name category sku')
      .populate('serialNumber', 'serialNumber imei');

    if (!claim) {
      return res.status(404).json({
        success: false,
        message: 'Warranty claim not found',
      });
    }

    res.status(200).json({
      success: true,
      data: claim,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating warranty claim',
      error: error.message,
    });
  }
};

// @desc    Update claim status
// @route   PUT /api/warranty-claims/:id/status
// @access  Public
const updateClaimStatus = async (req, res) => {
  try {
    const { status, performedBy, notes } = req.body;

    const claim = await WarrantyClaim.findById(req.params.id);

    if (!claim) {
      return res.status(404).json({
        success: false,
        message: 'Warranty claim not found',
      });
    }

    claim.status = status;
    claim.timeline.push({
      date: new Date(),
      status,
      action: `Status changed to ${status}`,
      performedBy,
      notes,
    });

    // Update serial number status based on claim status
    const serialNumber = await SerialNumber.findById(claim.serialNumber);
    if (serialNumber) {
      if (status === 'in_repair') {
        serialNumber.status = 'in_repair';
      } else if (status === 'closed' || status === 'rejected') {
        serialNumber.status = 'in_stock';
      }
      await serialNumber.save();
    }

    await claim.save();

    const populatedClaim = await WarrantyClaim.findById(claim._id)
      .populate('product', 'name category sku')
      .populate('serialNumber', 'serialNumber imei');

    res.status(200).json({
      success: true,
      data: populatedClaim,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating claim status',
      error: error.message,
    });
  }
};

// @desc    Approve claim and set resolution
// @route   PUT /api/warranty-claims/:id/approve
// @access  Public
const approveClaim = async (req, res) => {
  try {
    const {
      resolution,
      resolutionDetails,
      estimatedCompletionDate,
      assignedTo,
    } = req.body;

    const claim = await WarrantyClaim.findById(req.params.id);

    if (!claim) {
      return res.status(404).json({
        success: false,
        message: 'Warranty claim not found',
      });
    }

    claim.status = 'approved';
    claim.resolution = resolution;
    claim.resolutionDetails = resolutionDetails;
    claim.estimatedCompletionDate = estimatedCompletionDate;
    claim.assignedTo = assignedTo;

    claim.timeline.push({
      date: new Date(),
      status: 'approved',
      action: `Claim approved - Resolution: ${resolution}`,
      performedBy: assignedTo,
    });

    await claim.save();

    const populatedClaim = await WarrantyClaim.findById(claim._id)
      .populate('product', 'name category sku')
      .populate('serialNumber', 'serialNumber imei');

    res.status(200).json({
      success: true,
      data: populatedClaim,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error approving claim',
      error: error.message,
    });
  }
};

// @desc    Complete claim
// @route   PUT /api/warranty-claims/:id/complete
// @access  Public
const completeClaim = async (req, res) => {
  try {
    const { resolutionDetails, repairCost, replacementSerialNumber } = req.body;

    const claim = await WarrantyClaim.findById(req.params.id);

    if (!claim) {
      return res.status(404).json({
        success: false,
        message: 'Warranty claim not found',
      });
    }

    claim.status = claim.resolution === 'repair' ? 'repaired' : 'replaced';
    claim.resolutionDetails = resolutionDetails || claim.resolutionDetails;
    claim.repairCost = repairCost;
    claim.actualCompletionDate = new Date();

    if (replacementSerialNumber) {
      claim.replacementSerialNumber = replacementSerialNumber;
    }

    claim.timeline.push({
      date: new Date(),
      status: claim.status,
      action: 'Claim completed',
    });

    // Update original serial number
    const serialNumber = await SerialNumber.findById(claim.serialNumber);
    if (serialNumber) {
      if (claim.resolution === 'repair') {
        serialNumber.status = 'in_stock';
        serialNumber.repairHistory.push({
          date: new Date(),
          issue: claim.issueDescription,
          resolution: resolutionDetails,
          cost: repairCost,
        });
      } else if (claim.resolution === 'replace') {
        serialNumber.status = 'defective';
      }
      await serialNumber.save();
    }

    await claim.save();

    const populatedClaim = await WarrantyClaim.findById(claim._id)
      .populate('product', 'name category sku')
      .populate('serialNumber', 'serialNumber imei')
      .populate('replacementSerialNumber', 'serialNumber');

    res.status(200).json({
      success: true,
      data: populatedClaim,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error completing claim',
      error: error.message,
    });
  }
};

// @desc    Get warranty claim statistics
// @route   GET /api/warranty-claims/stats
// @access  Public
const getWarrantyStats = async (req, res) => {
  try {
    const totalClaims = await WarrantyClaim.countDocuments();
    const activeClaims = await WarrantyClaim.countDocuments({
      status: { $in: ['submitted', 'under_review', 'approved', 'in_repair'] },
    });
    const approvedClaims = await WarrantyClaim.countDocuments({
      status: 'approved',
    });
    const completedClaims = await WarrantyClaim.countDocuments({
      status: { $in: ['repaired', 'replaced', 'closed'] },
    });

    // Claims by resolution type
    const resolutionStats = await WarrantyClaim.aggregate([
      { $match: { resolution: { $ne: 'none' } } },
      { $group: { _id: '$resolution', count: { $sum: 1 } } },
    ]);

    // Average resolution time
    const avgResolutionTime = await WarrantyClaim.aggregate([
      {
        $match: {
          actualCompletionDate: { $exists: true },
          claimDate: { $exists: true },
        },
      },
      {
        $project: {
          resolutionTime: {
            $divide: [
              { $subtract: ['$actualCompletionDate', '$claimDate'] },
              1000 * 60 * 60 * 24, // Convert to days
            ],
          },
        },
      },
      { $group: { _id: null, avgDays: { $avg: '$resolutionTime' } } },
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalClaims,
        activeClaims,
        approvedClaims,
        completedClaims,
        resolutionStats,
        avgResolutionDays:
          avgResolutionTime.length > 0
            ? Math.round(avgResolutionTime[0].avgDays)
            : 0,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching warranty statistics',
      error: error.message,
    });
  }
};

// @desc    Delete warranty claim
// @route   DELETE /api/warranty-claims/:id
// @access  Public
const deleteWarrantyClaim = async (req, res) => {
  try {
    const claim = await WarrantyClaim.findByIdAndDelete(req.params.id);

    if (!claim) {
      return res.status(404).json({
        success: false,
        message: 'Warranty claim not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Warranty claim deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting warranty claim',
      error: error.message,
    });
  }
};

module.exports = {
  getAllWarrantyClaims,
  getWarrantyClaimById,
  searchWarrantyClaim,
  createWarrantyClaim,
  updateWarrantyClaim,
  updateClaimStatus,
  approveClaim,
  completeClaim,
  getWarrantyStats,
  deleteWarrantyClaim,
};
