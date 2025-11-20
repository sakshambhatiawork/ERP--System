const mongoose = require('mongoose');

const locationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Location name is required'],
      trim: true,
      unique: true,
    },
    type: {
      type: String,
      enum: ['warehouse', 'store', 'distribution_center', 'virtual'],
      default: 'warehouse',
    },
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: {
        type: String,
        default: 'India',
      },
    },
    contact: {
      manager: String,
      phone: String,
      email: String,
    },
    capacity: {
      type: Number,
      min: [0, 'Capacity cannot be negative'],
    },
    currentStock: {
      type: Number,
      default: 0,
      min: [0, 'Current stock cannot be negative'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual for capacity utilization percentage
locationSchema.virtual('utilizationPercent').get(function () {
  if (!this.capacity) return 0;
  return ((this.currentStock / this.capacity) * 100).toFixed(2);
});

const Location = mongoose.model('Location', locationSchema);

module.exports = Location;
