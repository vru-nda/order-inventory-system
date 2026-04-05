import * as orderService from './order.service.js';
import asyncHandler from '../../common/middlewares/asyncHandler.js';

export const createOrder = asyncHandler(async (req, res) => {
  const orderRequestId = req.headers['order-request-id'] || null;

  const order = await orderService.createOrder({
    ...req.body,
    userId: req.user.id,
    orderRequestId,
  });

  res.status(201).json({
    success: true,
    data: order,
  });
});

export const getOrderById = asyncHandler(async (req, res) => {
  const order = await orderService.getOrderById(req.params.id, req.user);
  res.status(200).json({
    success: true,
    data: order,
  });
});

export const getOrders = asyncHandler(async (req, res) => {
  const result = await orderService.getOrders(req.query, req.user);
  res.status(200).json({
    success: true,
    data: result.data,
    meta: result.meta,
  });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const {status} = req.body;

  const order = await orderService.updateOrderStatus(
    req.params.id,
    status,
    req.user,
  );

  res.status(200).json({
    success: true,
    data: order,
  });
});

export const updateOrderItems = asyncHandler(async (req, res) => {
  const order = await orderService.updateOrderItems(
    req.params.id,
    req.body.items,
    req.user,
  );

  res.json({
    success: true,
    data: order,
  });
});

export const getTopSellingProducts = asyncHandler(async (req, res) => {
  const data = await orderService.getTopSellingProducts();
  res.status(200).json({
    success: true,
    data: data,
  });
});

export const getRevenueByDay = asyncHandler(async (req, res) => {
  const data = await orderService.getRevenueByDay();
  res.status(200).json({
    success: true,
    data: data,
  });
});

export const getCustomerSummary = asyncHandler(async (req, res) => {
  const data = await orderService.getCustomerSummary();
  res.status(200).json({
    success: true,
    data: data,
  });
});
