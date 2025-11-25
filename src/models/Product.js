const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [100, 'Product name cannot exceed 100 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      enum: {
        values: ['Electronics', 'Accessories', 'Audio', 'Cables', 'Clothing', 'Food', 'Furniture', 'Stationery', 'Others'],
        message: '{VALUE} is not a valid category',
      },
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [0, 'Quantity cannot be negative'],
      default: 0,
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    sku: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
      uppercase: true,
    },
    barcode: {
      type: String,
      trim: true,
      sparse: true,
    },
    location: {
      type: String,
      default: 'Main Warehouse',
      trim: true,
    },
    batchNumber: {
      type: String,
      trim: true,
    },
    manufacturer: {
      type: String,
      trim: true,
    },
    weight: {
      type: Number,
      min: [0, 'Weight cannot be negative'],
    },
    dimensions: {
      length: Number,
      width: Number,
      height: Number,
      unit: {
        type: String,
        enum: ['cm', 'in', 'm'],
        default: 'cm',
      },
    },
    lowStockThreshold: {
      type: Number,
      default: 10,
      min: [0, 'Low stock threshold cannot be negative'],
    },
    isSerialTracked: {
      type: Boolean,
      default: false,
      index: true,
    },
    warrantyPeriodMonths: {
      type: Number,
      default: 12,
      min: [0, 'Warranty period cannot be negative'],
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

// Virtual field to check if stock is low
productSchema.virtual('isLowStock').get(function () {
  return this.quantity <= this.lowStockThreshold;
});

// Index for faster searches
productSchema.index({ name: 1, category: 1 });
productSchema.index({ quantity: 1 });
productSchema.index({ location: 1 });

// Pre-save middleware to generate SKU if not provided
productSchema.pre('save', async function (next) {
  if (!this.sku && this.isNew) {
    // Generate SKU: CATEGORY-XXXXX (e.g., ELEC-00001)
    const categoryCode = this.category.substring(0, 4).toUpperCase();
    
    // Find the last product with this category
    const lastProduct = await mongoose.model('Product')
      .findOne({ category: this.category })
      .sort({ createdAt: -1 })
      .select('sku');
    
    let nextNumber = 1;
    if (lastProduct && lastProduct.sku) {
      const match = lastProduct.sku.match(/-(\d+)$/);
      if (match) {
        nextNumber = parseInt(match[1]) + 1;
      }
    }
    
    this.sku = `${categoryCode}-${String(nextNumber).padStart(5, '0')}`;
  }
  next();
});

const Product = mongoose.model('Product', productSchema);

module.exports = Product;
