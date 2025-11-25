const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/serialNumberController');

// Serial number routes
router.get('/', getAllSerialNumbers);
router.get('/warranty/expiring', getExpiringWarranties);
router.get('/search/:query', searchSerialNumber);
router.get('/product/:productId/available', getAvailableSerials);
router.get('/:id', getSerialNumberById);
router.post('/', createSerialNumbers);
router.put('/:id', updateSerialNumber);
router.put('/:id/sell', markAsSold);
router.post('/:id/repair', addRepairHistory);
router.delete('/:id', deleteSerialNumber);

module.exports = router;
