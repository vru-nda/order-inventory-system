import express from 'express';
import {getInventory, updateInventory} from './inventory.controller.js';

const router = express.Router();

router.post('/update', updateInventory);
router.get('/', getInventory);

export default router;
