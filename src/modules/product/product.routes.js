import express from 'express';
import * as productController from './product.controller.js';
import {isAdmin} from '../../common/middlewares/isAdmin.js';

const router = express.Router();

/**
 * @route   POST /api/products
 * @desc    Create a new product
 * @access  Admin only
 */
router.post('/', isAdmin, productController.createProduct);

/**
 * @route   GET /api/products
 * @desc    Get product list with pagination and search
 * @access  Authenticated users
 */
router.get('/', productController.getProducts);

/**
 * @route   PATCH /api/products/:id
 * @desc    Update product details
 * @access  Admin only
 */
router.patch('/:id', isAdmin, productController.updateProduct);

export default router;
