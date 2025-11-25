const mongoose = require('mongoose');

const supplierSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Supplier name is required'],
            trim: true,
        },
        companyName: {
            type: String,
            trim: true,
        },
        email: {
            type: String,
            required: [true, 'Email is required'],
            trim: true,
            lowercase: true,
            match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
        },
        phone: {
            type: String,
            required: [true, 'Phone number is required'],
            trim: true,
        },
        address: {
            street: String,
            city: String,
            state: String,
            country: String,
            zipCode: String,
        },
        contactPerson: {
            name: String,
            email: String,
            phone: String,
            designation: String,
        },
        taxId: {
            type: String,
            trim: true,
        },
        paymentTerms: {
            type: String,
            enum: ['Net 15', 'Net 30', 'Net 45', 'Net 60', 'Due on Receipt', 'Custom'],
            default: 'Net 30',
        },
        customPaymentTerms: {
            type: String,
            trim: true,
        },
        creditLimit: {
            type: Number,
            default: 0,
            min: [0, 'Credit limit cannot be negative'],
        },
        status: {
            type: String,
            enum: ['Active', 'Inactive'],
            default: 'Active',
        },
        // Performance metrics
        totalOrders: {
            type: Number,
            default: 0,
            min: 0,
        },
        totalAmountSpent: {
            type: Number,
            default: 0,
            min: 0,
        },
        averageDeliveryTime: {
            type: Number, // in days
            default: 0,
        },
        reliabilityRating: {
            type: Number,
            min: 0,
            max: 5,
            default: 5,
        },
        notes: {
            type: String,
            maxlength: [1000, 'Notes cannot exceed 1000 characters'],
        },
    },
    {
        timestamps: true,
    }
);

// Indexes for faster searches
supplierSchema.index({ name: 1 });
supplierSchema.index({ email: 1 });
supplierSchema.index({ status: 1 });
supplierSchema.index({ createdAt: -1 });

// Virtual for full address
supplierSchema.virtual('fullAddress').get(function () {
    const parts = [
        this.address?.street,
        this.address?.city,
        this.address?.state,
        this.address?.zipCode,
        this.address?.country,
    ].filter(Boolean);
    return parts.join(', ');
});

const Supplier = mongoose.model('Supplier', supplierSchema);

module.exports = Supplier;
