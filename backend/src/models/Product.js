const mongoose = require('mongoose');
const { STOCK_STATUS } = require('../utils/stockStatus');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    brandId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Brand',
      required: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    barcode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      maxlength: 80,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    quantity: {
      type: Number,
      required: true,
      min: 0,
    },
    stockStatus: {
      type: String,
      enum: Object.values(STOCK_STATUS),
      required: true,
      default: STOCK_STATUS.OUT_OF_STOCK,
    },
    imageUrl: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

productSchema.index({ name: 1 });
productSchema.index({ category: 1 });
productSchema.index({ brandId: 1 });
productSchema.index({ barcode: 1 }, { unique: true });

module.exports = mongoose.model('Product', productSchema);
