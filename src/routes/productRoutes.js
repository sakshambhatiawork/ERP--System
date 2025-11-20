const express = require('express');
const router = express.Router();
const {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  adjustStock,
  getLowStockProducts,
} = require('../controllers/productController');

// Product routes
router.route('/').get(getAllProducts).post(createProduct);

router.route('/alerts/low-stock').get(getLowStockProducts);

router
  .route('/:id')
  .get(getProductById)
  .put(updateProduct)
  .delete(deleteProduct);

router.route('/:id/adjust-stock').patch(adjustStock);

module.exports = router;
