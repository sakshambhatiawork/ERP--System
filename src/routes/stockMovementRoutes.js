const express = require('express');
const router = express.Router();
const {
  getAllMovements,
  createTransfer,
  completeTransfer,
  cancelTransfer,
} = require('../controllers/stockMovementController');

router.get('/', getAllMovements);
router.post('/transfer', createTransfer);
router.put('/:id/complete', completeTransfer);
router.put('/:id/cancel', cancelTransfer);

module.exports = router;
