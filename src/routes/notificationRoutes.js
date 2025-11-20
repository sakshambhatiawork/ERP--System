const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const { triggerLowStockCheck } = require('../services/notificationService');

// @desc    Manually trigger low stock check
// @route   POST /api/notifications/check-low-stock
// @access  Private/Admin
router.post('/check-low-stock', protect, adminOnly, async (req, res) => {
  try {
    await triggerLowStockCheck();
    res.status(200).json({
      success: true,
      message: 'Low stock check triggered successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error triggering low stock check',
      error: error.message,
    });
  }
});

module.exports = router;
