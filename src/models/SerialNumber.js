const mongoose = require('mongoose');

const serialNumberSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'Product reference is required'],
      index: true,
    },
    serialNumber: {
      type: String,
      required: [true, 'Serial number is required'],
      unique: true,
      trim: true,
      uppercase: true,
      index: true,
    },
    imei: {
      type: String,
      trim: true,
      uppercase: true,
      sparse: true, // Allows null but enforces uniqueness when present
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      index: true,
    },
    status: {
      type: String,
      enum: ['in_stock', 'sold', 'returned', 'in_repair', 'defective', 'warranty_claim'],
      default: 'in_stock',
      index: true,
    },
    purchaseDate: {
      type: Date,
      default: Date.now,
    },
    warrantyStartDate: {
      type: Date,
      default: Date.now,
    },
    warrantyEndDate: {
      type: Date,
    },
    warrantyPeriodMonths: {
      type: Number,
      default: 12,
    },
    supplier: {
      type: String,
      trim: true,
    },
    purchasePrice: {
      type: Number,
      min: 0,
    },
    saleDate: {
      type: Date,
    },
    sale: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Sale',
    },
    customer: {
      name: String,
      email: String,
      phone: String,
    },
    notes: {
      type: String,
      trim: true,
    },
    repairHistory: [
      {
        date: {
          type: Date,
          default: Date.now,
        },
        issue: String,
        resolution: String,
        cost: Number,
        repairedBy: String,
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Virtual for warranty status
serialNumberSchema.virtual('warrantyStatus').get(function () {
  if (!this.warrantyEndDate) return 'no_warranty';
  const now = new Date();
  if (now > this.warrantyEndDate) return 'expired';
  const daysLeft = Math.ceil((this.warrantyEndDate - now) / (1000 * 60 * 60 * 24));
  if (daysLeft <= 30) return 'expiring_soon';
  return 'active';
});

// Virtual for days until warranty expires
serialNumberSchema.virtual('warrantyDaysRemaining').get(function () {
  if (!this.warrantyEndDate) return null;
  const now = new Date();
  const daysLeft = Math.ceil((this.warrantyEndDate - now) / (1000 * 60 * 60 * 24));
  return daysLeft > 0 ? daysLeft : 0;
});

// Pre-save middleware to calculate warranty end date
serialNumberSchema.pre('save', function (next) {
  // Always recalculate warranty end date if warranty period is set
  if (this.isModified('warrantyStartDate') || this.isModified('warrantyPeriodMonths') || !this.warrantyEndDate) {
    if (this.warrantyStartDate && this.warrantyPeriodMonths) {
      const endDate = new Date(this.warrantyStartDate);
      endDate.setMonth(endDate.getMonth() + this.warrantyPeriodMonths);
      this.warrantyEndDate = endDate;
    }
  }
  next();
});

// Ensure virtuals are included in JSON
serialNumberSchema.set('toJSON', { virtuals: true });
serialNumberSchema.set('toObject', { virtuals: true });

// Indexes for common queries
serialNumberSchema.index({ product: 1, status: 1 });
serialNumberSchema.index({ warrantyEndDate: 1, status: 1 });
serialNumberSchema.index({ location: 1, status: 1 });

const SerialNumber = mongoose.model('SerialNumber', serialNumberSchema);

module.exports = SerialNumber;
