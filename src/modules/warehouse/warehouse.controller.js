import * as warehouseService from './warehouse.service.js';
import asyncHandler from '../../common/middlewares/asyncHandler.js';

export const createWarehouse = asyncHandler(async (req, res) => {
  const warehouse = await warehouseService.createWarehouse(req.body);

  res.status(201).json({
    success: true,
    data: warehouse,
  });
});

export const getWarehouses = asyncHandler(async (req, res) => {
  const warehouses = await warehouseService.getWarehouses();

  res.json({
    success: true,
    data: warehouses,
  });
});
