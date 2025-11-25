const mongoose = require('mongoose');

const purchaseOrderItemSchema = new mongoose.Schema({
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
    unitPrice: {
        type: Number,
        required: [true, 'Unit price is required'],
        min: [0, 'Unit price cannot be negative'],
    },
    subtotal: {
        type: Number,
        required: true,
    },
});

const purchaseOrderSchema = new mongoose.Schema(
    {
        poNumber: {
            type: String,
            unique: true,
        },
        items: [purchaseOrderItemSchema],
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
        supplierName: {
            type: String,
            required: [true, 'Supplier name is required'],
            trim: true,
        },
        supplierEmail: {
            type: String,
            trim: true,
            lowercase: true,
        },
        supplierPhone: {
            type: String,
            trim: true,
        },
        supplierAddress: {
            type: String,
            trim: true,
        },
        status: {
            type: String,
            enum: ['Draft', 'Sent', 'Confirmed', 'Received', 'Cancelled'],
            default: 'Draft',
        },
        expectedDeliveryDate: {
            type: Date,
            required: [true, 'Expected delivery date is required'],
        },
        actualDeliveryDate: {
            type: Date,
        },
        quotation: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Quotation',
        },
        supplier: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Supplier',
        },
    },
    {
        timestamps: true,
    }
);

// Index for faster searches
purchaseOrderSchema.index({ createdAt: -1 });
purchaseOrderSchema.index({ status: 1 });
purchaseOrderSchema.index({ supplierName: 1 });

// Pre-save middleware to generate PO number
purchaseOrderSchema.pre('save', async function (next) {
    if (this.isNew && !this.poNumber) {
        const date = new Date();
        const dateStr = date.toISOString().split('T')[0].replace(/-/g, '');
        const count = await mongoose.model('PurchaseOrder').countDocuments({
            createdAt: {
                $gte: new Date(date.setHours(0, 0, 0, 0)),
                $lt: new Date(date.setHours(23, 59, 59, 999)),
            },
        });
        this.poNumber = `PO-${dateStr}-${String(count + 1).padStart(4, '0')}`;
    }
    next();
});

const PurchaseOrder = mongoose.model('PurchaseOrder', purchaseOrderSchema);

module.exports = PurchaseOrder;
