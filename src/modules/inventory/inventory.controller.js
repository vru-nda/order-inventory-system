import * as inventoryService from './inventory.service.js';

export const updateInventory = async (req, res, next) => {
  try {
    const result = await inventoryService.updateInventory(req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

export const getInventory = async (req, res, next) => {
  try {
    const result = await inventoryService.getInventory(req.query.productId);
    res.json(result);
  } catch (err) {
    next(err);
  }
};
