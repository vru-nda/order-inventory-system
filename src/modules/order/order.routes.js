import express from 'express';
import * as orderController from './order.controller.js';

const router = express.Router();

router
  .post('/', orderController.createOrder)
  .get('/', orderController.getOrders);
router.get('/:id', orderController.getOrderById);

router.patch('/:id/status', orderController.updateOrderStatus);

router.patch('/:id/items', orderController.updateOrderItems);

router.get('/analytics/top-products', orderController.getTopSellingProducts);

router.get('/analytics/revenue', orderController.getRevenueByDay);

router.get('/analytics/customers', orderController.getCustomerSummary);

export default router;
