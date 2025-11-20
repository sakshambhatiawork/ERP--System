const express = require('express');
const router = express.Router();
const {
  getAllSales,
  getSaleById,
  createSale,
  updateSaleStatus,
} = require('../controllers/saleController');

// Sale routes
router.route('/').get(getAllSales).post(createSale);

router.route('/:id').get(getSaleById);

router.route('/:id/status').patch(updateSaleStatus);

module.exports = router;
