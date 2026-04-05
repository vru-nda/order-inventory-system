import express from 'express';
import * as orderController from './order.controller.js';
import {isAdmin} from '../../common/middlewares/isAdmin.js';

const router = express.Router();

/**
 * @route   POST /api/orders
 * @desc    Create a new order with multiple items
 * @access  Authenticated users
 */
router.post('/', orderController.createOrder);

/**
 * @route   GET /api/orders
 * @desc    Get orders (user sees own orders, admin sees all)
 * @access  Authenticated users / Admin
 */
router.get('/', orderController.getOrders);

/**
 * @route   GET /api/orders/:id
 * @desc    Get a single order by ID
 * @access  Authenticated users / Admin
 */
router.get('/:id', orderController.getOrderById);

/**
 * @route   PATCH /api/orders/:id/status
 * @desc    Update order status (user can cancel, admin can update any status)
 * @access  Authenticated users / Admin
 */
router.patch('/:id/status', orderController.updateOrderStatus);

/**
 * @route   PATCH /api/orders/:id/items
 * @desc    Update order items (only when status = created)
 * @access  Authenticated users / Admin
 */
router.patch('/:id/items', orderController.updateOrderItems);

/**
 * @route   GET /api/orders/analytics/top-products
 * @desc    Get top-selling products
 * @access  Admin only
 */
router.get(
  '/analytics/top-products',
  isAdmin,
  orderController.getTopSellingProducts,
);

/**
 * @route   GET /api/orders/analytics/revenue
 * @desc    Get revenue grouped by day
 * @access  Admin only
 */
router.get('/analytics/revenue', isAdmin, orderController.getRevenueByDay);

/**
 * @route   GET /api/orders/analytics/customers
 * @desc    Get customer order summary
 * @access  Admin only
 */
router.get('/analytics/customers', isAdmin, orderController.getCustomerSummary);

export default router;
