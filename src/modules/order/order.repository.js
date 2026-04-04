import {Order} from './order.model.js';

export const createOrder = async (data, session) => {
  return Order.create([data], {session}).then((res) => res[0]);
};

export const getOrderById = async (id) => {
  return Order.findById(id);
};

export const getOrders = async ({filter, skip, limit}) => {
  return Order.find(filter).skip(skip).limit(limit).sort({createdAt: -1});
};
