import mongoose from 'mongoose';
import {ORDER_STATUS} from '../../common/constants/order.js';

const orderItemSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  warehouseId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
  },
  priceSnapshot: {
    type: Number,
    required: true,
  },
});

const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    items: [orderItemSchema],
    status: {
      type: String,
      enum: Object.values(ORDER_STATUS),
      default: ORDER_STATUS.CREATED,
    },
    totalAmount: {
      type: Number,
      required: true,
    },
    orderRequestId: {
      type: String,
      sparse: true,
    },
  },
  {
    timestamps: true,
  },
);

orderSchema.index({orderRequestId: 1, userId: 1}, {unique: true});

export const Order = mongoose.model('Order', orderSchema);
