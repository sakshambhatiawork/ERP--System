const mongoose = require('mongoose');

const warrantyClaimSchema = new mongoose.Schema(
  {
    serialNumber: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SerialNumber',
      required: [true, 'Serial number reference is required'],
      index: true,
    },
    claimNumber: {
      type: String,
      unique: true,
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    customer: {
      name: {
        type: String,
        required: [true, 'Customer name is required'],
        trim: true,
      },
      email: {
        type: String,
        required: [true, 'Customer email is required'],
        trim: true,
        lowercase: true,
      },
      phone: {
        type: String,
        required: [true, 'Customer phone is required'],
        trim: true,
      },
      address: String,
    },
    claimDate: {
      type: Date,
      default: Date.now,
      index: true,
    },
    issueType: {
      type: String,
      enum: [
        'defective',
        'malfunction',
        'damaged',
        'not_working',
        'performance_issue',
        'other',
      ],
      required: true,
    },
    issueDescription: {
      type: String,
      required: [true, 'Issue description is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: [
        'submitted',
        'under_review',
        'approved',
        'rejected',
        'in_repair',
        'repaired',
        'replaced',
        'refunded',
        'closed',
      ],
      default: 'submitted',
      index: true,
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium',
    },
    resolution: {
      type: String,
      enum: ['repair', 'replace', 'refund', 'rejected', 'none'],
      default: 'none',
    },
    resolutionDetails: {
      type: String,
      trim: true,
    },
    resolutionDate: {
      type: Date,
    },
    estimatedCompletionDate: {
      type: Date,
    },
    actualCompletionDate: {
      type: Date,
    },
    repairCost: {
      type: Number,
      min: 0,
      default: 0,
    },
    replacementProduct: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
    },
    replacementSerialNumber: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SerialNumber',
    },
    refundAmount: {
      type: Number,
      min: 0,
    },
    assignedTo: {
      type: String,
      trim: true,
    },
    attachments: [
      {
        filename: String,
        url: String,
        uploadDate: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    notes: {
      type: String,
      trim: true,
    },
    timeline: [
      {
        date: {
          type: Date,
          default: Date.now,
        },
        status: String,
        action: String,
        performedBy: String,
        notes: String,
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Pre-save middleware to generate claim number
warrantyClaimSchema.pre('save', async function (next) {
  if (!this.claimNumber) {
    const count = await mongoose.model('WarrantyClaim').countDocuments();
    const year = new Date().getFullYear();
    this.claimNumber = `WC${year}-${String(count + 1).padStart(6, '0')}`;
  }
  next();
});

// Pre-save middleware to add timeline entry on status change
warrantyClaimSchema.pre('save', function (next) {
  if (this.isModified('status') && !this.isNew) {
    this.timeline.push({
      date: new Date(),
      status: this.status,
      action: `Status changed to ${this.status}`,
    });
  }
  next();
});

// Virtual for claim age in days
warrantyClaimSchema.virtual('ageInDays').get(function () {
  const now = new Date();
  const diffTime = Math.abs(now - this.claimDate);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Virtual for is overdue
warrantyClaimSchema.virtual('isOverdue').get(function () {
  if (!this.estimatedCompletionDate || this.status === 'closed') return false;
  return new Date() > this.estimatedCompletionDate;
});

// Ensure virtuals are included in JSON
warrantyClaimSchema.set('toJSON', { virtuals: true });
warrantyClaimSchema.set('toObject', { virtuals: true });

// Indexes for common queries
warrantyClaimSchema.index({ status: 1, claimDate: -1 });
warrantyClaimSchema.index({ 'customer.email': 1 });
warrantyClaimSchema.index({ product: 1, status: 1 });

const WarrantyClaim = mongoose.model('WarrantyClaim', warrantyClaimSchema);

module.exports = WarrantyClaim;
