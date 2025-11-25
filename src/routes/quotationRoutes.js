const express = require('express');
const router = express.Router();
const {
    getAllQuotations,
    getQuotationById,
    createQuotation,
    updateQuotationStatus,
    deleteQuotation,
    getAcceptedQuotations,
} = require('../controllers/quotationController');

// Quotation routes
router.route('/').get(getAllQuotations).post(createQuotation);

router.route('/accepted').get(getAcceptedQuotations);

router.route('/:id').get(getQuotationById).delete(deleteQuotation);

router.route('/:id/status').patch(updateQuotationStatus);

module.exports = router;
