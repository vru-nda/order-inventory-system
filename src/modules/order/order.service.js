import mongoose from 'mongoose';
import * as inventoryRepo from '../inventory/inventory.repository.js';
import {Product} from '../product/product.model.js';
import * as orderRepo from './order.repository.js';
import {ALLOWED_ORDER_TRANSITION} from '../../common/constants/order.js';
import {CustomError} from '../../common/errors/customError.js';

export const createOrder = async ({userId, items}) => {
  if (!userId || !items?.length) {
    throw new CustomError('Invalid order data', 400);
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const {productId, warehouseId, quantity} = item;

      // 1. Get product price
      const product = await Product.findById(productId);
      if (!product) {
        throw new CustomError('Product not found', 404);
      }

      // 2. Deduct inventory
      const updatedInventory = await inventoryRepo.deductStock({
        productId,
        warehouseId,
        quantity,
        session,
      });

      if (!updatedInventory) {
        throw new CustomError('Insufficient stock', 400);
      }

      const itemTotal = product.price * quantity;
      totalAmount += itemTotal;

      orderItems.push({
        productId,
        warehouseId,
        quantity,
        priceSnapshot: product.price,
      });
    }

    // 3. Create order
    const order = await orderRepo.createOrder(
      {
        userId,
        items: orderItems,
        totalAmount,
      },
      session,
    );

    await session.commitTransaction();
    return order;
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
};

export const getOrders = async (query) => {
  const page = parseInt(query.page) || 1;
  const limit = parseInt(query.limit) || 10;
  const skip = (page - 1) * limit;

  let filter = {};

  if (query.status) {
    filter.status = query.status;
  }

  if (query.userId) {
    filter.userId = query.userId;
  }

  const orders = await orderRepo.getOrders({filter, skip, limit});

  return {
    data: orders,
    page,
    limit,
  };
};

export const getOrderById = async (id) => {
  const order = await orderRepo.getOrderById(id);

  if (!order) {
    throw new CustomError('Order not found', 404);
  }

  return order;
};

export const updateOrderStatus = async (id, newStatus) => {
  if (!newStatus) {
    throw new CustomError('Status is required', 400);
  }

  const order = await orderRepo.getOrderById(id);

  if (!order) {
    throw new CustomError('Order not found', 404);
  }

  const currentStatus = order.status;

  const allowed = ALLOWED_ORDER_TRANSITION[currentStatus] || [];

  if (!allowed.includes(newStatus)) {
    throw new CustomError(
      `Invalid status transition from ${currentStatus} to ${newStatus}`,
      400,
    );
  }

  return orderRepo.updateOrderById(id, {status: newStatus});
};

export const getTopSellingProducts = async () => {
  return orderRepo.getTopSellingProducts();
};

export const getRevenueByDay = async () => {
  return orderRepo.getRevenueByDay();
};

export const getCustomerSummary = async () => {
  return orderRepo.getCustomerSummary();
};
