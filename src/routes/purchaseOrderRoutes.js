const express = require('express');
const router = express.Router();
const {
    getAllPurchaseOrders,
    getPurchaseOrderById,
    createPurchaseOrder,
    updatePurchaseOrderStatus,
    deletePurchaseOrder,
} = require('../controllers/purchaseOrderController');

// Purchase Order routes
router.route('/').get(getAllPurchaseOrders).post(createPurchaseOrder);

router.route('/:id').get(getPurchaseOrderById).delete(deletePurchaseOrder);

router.route('/:id/status').patch(updatePurchaseOrderStatus);

module.exports = router;
