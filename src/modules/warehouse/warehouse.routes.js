import express from 'express';
import * as warehouseController from './warehouse.controller.js';

const router = express.Router();

router
  .get('/', warehouseController.getWarehouses)
  .post('/', warehouseController.createWarehouse);

export default router;
