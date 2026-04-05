import {Warehouse} from './warehouse.model.js';

export const createWarehouse = async (data) => {
  return Warehouse.create(data);
};

export const getWarehouses = async () => {
  return Warehouse.find().sort({createdAt: -1});
};

export const getWarehouseById = async (id) => {
  return Warehouse.findById(id);
};
