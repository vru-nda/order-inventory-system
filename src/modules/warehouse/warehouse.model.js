import mongoose from 'mongoose';

const warehouseSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    location: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  },
);

export const Warehouse = mongoose.model('Warehouse', warehouseSchema);
