import * as warehouseRepo from './warehouse.repository.js';
import {CustomError} from '../../common/errors/customError.js';

export const createWarehouse = async (data) => {
  if (!data.name) {
    throw new CustomError('Warehouse name is required', 400);
  }

  return warehouseRepo.createWarehouse(data);
};

export const getWarehouses = async () => {
  return warehouseRepo.getWarehouses();
};

export const getWarehouseById = async (id) => {
  const warehouse = await warehouseRepo.getWarehouseById(id);

  if (!warehouse) {
    throw new CustomError('Warehouse not found', 404);
  }

  return warehouse;
};
