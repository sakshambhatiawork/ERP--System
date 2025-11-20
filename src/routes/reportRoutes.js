const express = require('express');
const router = express.Router();
const {
  getInventorySummary,
  getSalesSummary,
  getProductStockReport,
  getSalesTrend,
  exportSalesReport,
  exportInventoryReport,
} = require('../controllers/reportController');

// Report routes
router.get('/inventory-summary', getInventorySummary);
router.get('/sales-summary', getSalesSummary);
router.get('/product-stock', getProductStockReport);
router.get('/sales-trend', getSalesTrend);

// Export routes
router.get('/export/sales', exportSalesReport);
router.get('/export/inventory', exportInventoryReport);

module.exports = router;
