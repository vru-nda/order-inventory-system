import * as orderService from './order.service.js';

export const createOrder = async (req, res, next) => {
  try {
    const order = await orderService.createOrder(req.body);
    res.status(201).json(order);
  } catch (err) {
    next(err);
  }
};

export const getOrders = async (req, res, next) => {
  try {
    const result = await orderService.getOrders(req.query);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    const order = await orderService.getOrderById(req.params.id);
    res.json(order);
  } catch (err) {
    next(err);
  }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const {status} = req.body;

    const order = await orderService.updateOrderStatus(req.params.id, status);

    res.json(order);
  } catch (err) {
    next(err);
  }
};

export const getTopSellingProducts = async (req, res, next) => {
  try {
    const data = await orderService.getTopSellingProducts();
    res.json(data);
  } catch (err) {
    next(err);
  }
};

export const getRevenueByDay = async (req, res, next) => {
  try {
    const data = await orderService.getRevenueByDay();
    res.json(data);
  } catch (err) {
    next(err);
  }
};

export const getCustomerSummary = async (req, res, next) => {
  try {
    const data = await orderService.getCustomerSummary();
    res.json(data);
  } catch (err) {
    next(err);
  }
};
