import {Inventory} from './inventory.model.js';

// Create or update inventory
export const updateOrInsertInventory = async ({
  productId,
  warehouseId,
  quantity,
}) => {
  return Inventory.findOneAndUpdate(
    {productId, warehouseId},
    {$set: {quantity}},
    {upsert: true, new: true},
  );
};

// Get inventory for product
export const getInventoryByProduct = async (productId) => {
  return Inventory.find({productId});
};

// Deduct stock from inventory
export const deductStock = async ({
  productId,
  warehouseId,
  quantity,
  session,
}) => {
  return Inventory.findOneAndUpdate(
    {
      productId,
      warehouseId,
      quantity: {$gte: quantity},
    },
    {
      $inc: {quantity: -quantity},
    },
    {new: true, session},
  );
};

export const addStock = async ({productId, warehouseId, quantity, session}) => {
  return Inventory.findOneAndUpdate(
    {productId, warehouseId},
    {$inc: {quantity: quantity}},
    {new: true, session},
  );
};
