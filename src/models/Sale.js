const mongoose = require('mongoose');

const saleItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: [true, 'Product is required'],
  },
  productName: {
    type: String,
    required: true,
  },
  quantity: {
    type: Number,
    required: [true, 'Quantity is required'],
    min: [1, 'Quantity must be at least 1'],
  },
  priceAtSale: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative'],
  },
  subtotal: {
    type: Number,
    required: true,
  },
  serialNumbers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SerialNumber',
  }],
});

const saleSchema = new mongoose.Schema(
  {
    saleNumber: {
      type: String,
      unique: true,
    },
    items: [saleItemSchema],
    totalAmount: {
      type: Number,
      required: [true, 'Total amount is required'],
      min: [0, 'Total amount cannot be negative'],
    },
    totalItems: {
      type: Number,
      required: true,
      min: [1, 'At least one item is required'],
    },
    customerName: {
      type: String,
      trim: true,
    },
    customerEmail: {
      type: String,
      trim: true,
      lowercase: true,
    },
    paymentMethod: {
      type: String,
      enum: ['Cash', 'Card', 'UPI', 'Other'],
      default: 'Cash',
    },
    notes: {
      type: String,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
    },
    status: {
      type: String,
      enum: ['Completed', 'Cancelled', 'Refunded'],
      default: 'Completed',
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster searches
saleSchema.index({ createdAt: -1 });
saleSchema.index({ status: 1 });

// Pre-save middleware to generate sale number
saleSchema.pre('save', async function (next) {
  if (this.isNew && !this.saleNumber) {
    const date = new Date();
    const dateStr = date.toISOString().split('T')[0].replace(/-/g, '');
    const count = await mongoose.model('Sale').countDocuments({
      createdAt: {
        $gte: new Date(date.setHours(0, 0, 0, 0)),
        $lt: new Date(date.setHours(23, 59, 59, 999)),
      },
    });
    this.saleNumber = `SALE-${dateStr}-${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

const Sale = mongoose.model('Sale', saleSchema);

module.exports = Sale;
