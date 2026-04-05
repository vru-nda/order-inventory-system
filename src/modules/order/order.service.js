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

    const existing = await orderRepo.findByOrderRequestId(
      orderRequestId,
      userId,
    );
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

export const getOrders = async (query, user) => {
  const page = parseInt(query.page) || 1;
  const limit = parseInt(query.limit) || 10;
  const skip = (page - 1) * limit;

  let filter = {};

  if (user.role !== 'admin') {
    filter.userId = user.id;
  }

  if (query.status) {
    filter.status = query.status;
  }

  if (query.status) {
    filter.status = query.status;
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

export const getOrderById = async (id, user) => {
  const filter = {_id: id};

  if (user.role !== 'admin') {
    filter.userId = user.id;
  }

  const order = await orderRepo.getOrderById(filter);

  if (!order) {
    throw new CustomError('Order not found', 404);
  }

  return order;
};

export const updateOrderStatus = async (id, newStatus, user) => {
  if (!newStatus) {
    throw new CustomError('Status is required', 400);
  }

  const filter = {_id: id};

  if (user.role !== 'admin') {
    filter.userId = user.id;
  }

  if (user.role !== 'admin' && newStatus !== 'cancelled') {
    throw new CustomError('Forbidden', 403);
  }

  const order = await orderRepo.getOrderById(filter);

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

export const updateOrderItems = async (orderId, newItems, user) => {
  if (!newItems?.length) {
    throw new CustomError('Items are required', 400);
  }

  const filter = {_id: orderId};

  if (user.role !== 'admin') {
    filter.userId = user.id;
  }

  const order = await orderRepo.getOrderById(filter);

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

    const existingMap = new Map(
      order.items.map((i) => [i.productId.toString(), i]),
    );

    const updatedItems = [];

    for (const newItem of newItems) {
      // Basic validation
      if (!newItem.productId || !newItem.warehouseId) {
        throw new CustomError('Invalid item data', 400);
      }

      if (newItem.quantity <= 0) {
        throw new CustomError('Quantity must be greater than 0', 400);
      }

      const productId = newItem.productId.toString();
      const existingItem = existingMap.get(productId);

      const diff = newItem.quantity - (existingItem?.quantity || 0);

      // Deduct additional stock
      if (diff > 0) {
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

      // Return stock
      if (diff < 0) {
        await inventoryRepo.addStock({
          productId: newItem.productId,
          warehouseId: newItem.warehouseId,
          quantity: Math.abs(diff),
          session,
        });
      }

      // Fetch product inside transaction
      const product = await Product.findById(newItem.productId).session(
        session,
      );

      if (!product) {
        throw new CustomError('Product not found', 404);
      }

      const priceSnapshot = existingItem?.priceSnapshot ?? product.price;

      totalAmount += priceSnapshot * newItem.quantity;

      updatedItems.push({
        productId: newItem.productId,
        warehouseId: newItem.warehouseId,
        quantity: newItem.quantity,
        priceSnapshot,
      });
    }

    // Update order
    order.set('items', updatedItems);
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
