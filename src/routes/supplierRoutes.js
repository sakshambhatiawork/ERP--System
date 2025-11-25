const express = require('express');
const router = express.Router();
const {
    getAllSuppliers,
    getSupplierById,
    createSupplier,
    updateSupplier,
    deleteSupplier,
    getSupplierStats,
} = require('../controllers/supplierController');

// Supplier routes
router.route('/').get(getAllSuppliers).post(createSupplier);

router.route('/:id').get(getSupplierById).put(updateSupplier).delete(deleteSupplier);

router.route('/:id/stats').get(getSupplierStats);

module.exports = router;
