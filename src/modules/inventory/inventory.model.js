import mongoose from 'mongoose';

const inventorySchema = new mongoose.Schema(
  {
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
      min: 0,
    },
  },
  {
    timestamps: true,
  },
);

// 🔥 Prevent duplicate inventory entries
inventorySchema.index({productId: 1, warehouseId: 1}, {unique: true});

export const Inventory = mongoose.model('Inventory', inventorySchema);
