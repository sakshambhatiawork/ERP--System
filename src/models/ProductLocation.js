const mongoose = require('mongoose');

const productLocationSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    location: {
      type: String,
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: [0, 'Quantity cannot be negative'],
      default: 0,
    },
    batchNumber: {
      type: String,
      trim: true,
    },
    lastUpdated: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index to ensure one record per product per location
productLocationSchema.index({ product: 1, location: 1 }, { unique: true });

// Index for faster location-based queries
productLocationSchema.index({ location: 1 });

const ProductLocation = mongoose.model('ProductLocation', productLocationSchema);

module.exports = ProductLocation;
