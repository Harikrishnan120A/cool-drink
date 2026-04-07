const mongoose = require('mongoose');

const saleSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    soldBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    totalPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    barcode: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    note: {
      type: String,
      default: '',
      trim: true,
      maxlength: 250,
    },
  },
  {
    timestamps: true,
  }
);

saleSchema.index({ createdAt: -1 });
saleSchema.index({ barcode: 1 });
saleSchema.index({ soldBy: 1, createdAt: -1 });

module.exports = mongoose.model('Sale', saleSchema);
