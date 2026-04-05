import express from 'express';
import * as warehouseController from './warehouse.controller.js';
import {isAdmin} from '../../common/middlewares/isAdmin.js';

const router = express.Router();

router
  .get('/', isAdmin, warehouseController.getWarehouses)
  .post('/', isAdmin, warehouseController.createWarehouse);

export default router;
