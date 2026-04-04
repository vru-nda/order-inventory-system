import mongoose from 'mongoose';
import * as orderRepo from './order.repository.js';
import * as inventoryRepo from '../inventory/inventory.repository.js';
import {Product} from '../product/product.model.js';

export const createOrder = async ({userId, items}) => {
  if (!userId || !items?.length) {
    throw new Error('Invalid order data');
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
      if (!product) throw new Error('Product not found');

      // 2. Deduct inventory
      const updatedInventory = await inventoryRepo.deductStock({
        productId,
        warehouseId,
        quantity,
        session,
      });

      if (!updatedInventory) {
        throw new Error('Insufficient stock');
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
