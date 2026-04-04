import * as inventoryRepo from './inventory.repository.js';

export const updateInventory = async (data) => {
  const {productId, warehouseId, quantity} = data;

  if (!productId || !warehouseId || quantity < 0) {
    throw new Error('Invalid inventory data');
  }

  return inventoryRepo.updateOrInsertInventory(data);
};

export const getInventory = async (productId) => {
  if (!productId) {
    throw new Error('Product ID is required');
  }

  return inventoryRepo.getInventoryByProduct(productId);
};
