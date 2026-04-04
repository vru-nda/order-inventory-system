import * as orderService from './order.service.js';
import asyncHandler from '../../common/middlewares/asyncHandler.js';

export const createOrder = asyncHandler(async (req, res) => {
  const order = await orderService.createOrder(req.body);
  res.status(201).json(order);
});

export const getOrderById = asyncHandler(async (req, res) => {
  const order = await orderService.getOrderById(req.params.id);
  res.json(order);
});

export const getOrders = asyncHandler(async (req, res) => {
  const result = await orderService.getOrders(req.query);
  res.json(result);
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const {status} = req.body;

  const order = await orderService.updateOrderStatus(req.params.id, status);

  res.json(order);
});

export const getTopSellingProducts = asyncHandler(async (req, res) => {
  const data = await orderService.getTopSellingProducts();
  res.json(data);
});

export const getRevenueByDay = asyncHandler(async (req, res) => {
  const data = await orderService.getRevenueByDay();
  res.json(data);
});

export const getCustomerSummary = asyncHandler(async (req, res) => {
  const data = await orderService.getCustomerSummary();
  res.json(data);
});
