import express from 'express';
import {getInventory, updateInventory} from './inventory.controller.js';
import {isAdmin} from '../../common/middlewares/isAdmin.js';

const router = express.Router();

/**
 * @route   POST /api/inventory/update
 * @desc    Update or upsert inventory for a product in a warehouse
 * @access  Admin only
 */
router.post('/update', isAdmin, updateInventory);

/**
 * @route   GET /api/inventory
 * @desc    Get inventory list (can include filters like product/warehouse)
 * @access  Admin only
 */
router.get('/', isAdmin, getInventory);

export default router;
