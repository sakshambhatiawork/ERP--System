const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/warrantyController');

// Warranty claim routes
router.get('/', getAllWarrantyClaims);
router.get('/stats', getWarrantyStats);
router.get('/search/:claimNumber', searchWarrantyClaim);
router.get('/:id', getWarrantyClaimById);
router.post('/', createWarrantyClaim);
router.put('/:id', updateWarrantyClaim);
router.put('/:id/status', updateClaimStatus);
router.put('/:id/approve', approveClaim);
router.put('/:id/complete', completeClaim);
router.delete('/:id', deleteWarrantyClaim);

module.exports = router;
