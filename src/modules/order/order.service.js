import mongoose from 'mongoose';
import * as inventoryRepo from '../inventory/inventory.repository.js';
import {Product} from '../product/product.model.js';
import * as orderRepo from './order.repository.js';
import {ALLOWED_ORDER_TRANSITION} from '../../common/constants/order.js';
import {CustomError} from '../../common/errors/customError.js';

export const createOrder = async ({userId, items, orderRequestId}) => {
  if (!userId || !items?.length) {
    throw new CustomError('Invalid order data', 400);
  }

  // If an order with the same key exists, return it instead of creating a new one
  if (orderRequestId) {
    console.log('Returning existing order for request ID:', orderRequestId);

    const existing = await orderRepo.findByOrderRequestId(orderRequestId);
    if (existing) return existing;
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
        throw new CustomError('Insufficient stock', 400, {
          productId,
          requestedQty: quantity,
        });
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
        orderRequestId,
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

  const [orders, total] = await Promise.all([
    orderRepo.getOrders({filter, skip, limit}),
    orderRepo.countOrders(filter),
  ]);

  return {
    data: orders,
    meta: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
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

  const allowed = ALLOWED_ORDER_TRANSITION[order.status] || [];

  if (!allowed.includes(newStatus)) {
    throw new CustomError(
      `Invalid status transition from ${order.status} to ${newStatus}`,
      400,
    );
  }

  return orderRepo.updateOrderById(id, {status: newStatus});
};

export const updateOrderItems = async (orderId, newItems) => {
  const order = await orderRepo.getOrderById(orderId);

  if (!order) {
    throw new CustomError('Order not found', 404);
  }

  if (order.status !== 'created') {
    throw new CustomError('Only unconfirmed orders can be modified', 400);
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    let totalAmount = 0;

    for (const newItem of newItems) {
      const existingItem = order.items.find(
        (i) => i.productId.toString() === newItem.productId,
      );

      const diff = newItem.quantity - (existingItem?.quantity || 0);

      if (diff > 0) {
        // need more stock
        const updated = await inventoryRepo.deductStock({
          productId: newItem.productId,
          warehouseId: newItem.warehouseId,
          quantity: diff,
          session,
        });

        if (!updated) {
          throw new CustomError('Insufficient stock', 400);
        }
      }

      if (diff < 0) {
        // return stock
        await inventoryRepo.addStock({
          productId: newItem.productId,
          warehouseId: newItem.warehouseId,
          quantity: Math.abs(diff),
          session,
        });
      }

      const product = await Product.findById(newItem.productId);

      totalAmount += product.price * newItem.quantity;
    }

    order.items = newItems;
    order.totalAmount = totalAmount;

    await order.save({session});

    await session.commitTransaction();

    return order;
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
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
