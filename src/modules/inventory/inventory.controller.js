import asyncHandler from '../../common/middlewares/asyncHandler.js';
import * as inventoryService from './inventory.service.js';

export const updateInventory = asyncHandler(async (req, res) => {
  const result = await inventoryService.updateInventory(req.body);
  res.status(200).json({
    success: true,
    data: result,
  });
});

export const getInventory = asyncHandler(async (req, res) => {
  const result = await inventoryService.getInventory(req.query.productId);
  res.status(200).json({
    success: true,
    data: result,
  });
});
