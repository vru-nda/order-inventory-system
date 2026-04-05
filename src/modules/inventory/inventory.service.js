import {CustomError} from '../../common/errors/customError.js';
import * as inventoryRepo from './inventory.repository.js';
import {getWarehouseById} from '../warehouse/warehouse.repository.js';

export const updateInventory = async (data) => {
  const {productId, warehouseId, quantity} = data;

  if (!productId || !warehouseId || quantity < 0) {
    throw new CustomError('Invalid inventory data', 400);
  }

  const warehouse = await getWarehouseById(warehouseId);

  if (!warehouse) {
    throw new CustomError('Invalid warehouseId', 400);
  }

  return inventoryRepo.updateOrInsertInventory(data);
};

export const getInventory = async (productId) => {
  if (!productId) {
    throw new CustomError('Product ID is required', 400);
  }

  return inventoryRepo.getInventoryByProduct(productId);
};
