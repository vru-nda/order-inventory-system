import {Order} from './order.model.js';

export const createOrder = async (data, session) => {
  return Order.create([data], {session}).then((res) => res[0]);
};

export const getOrderById = (filter) => {
  return Order.findOne(filter);
};

export const getOrders = async ({filter, skip, limit}) => {
  return Order.find(filter).skip(skip).limit(limit).sort({createdAt: -1});
};

export const countOrders = async (filter) => {
  return Order.countDocuments(filter);
};

export const updateOrderById = async (id, data) => {
  return Order.findByIdAndUpdate(id, data, {new: true});
};

export const getTopSellingProducts = async () => {
  return Order.aggregate([
    {$unwind: '$items'},

    {
      $group: {
        _id: '$items.productId',
        totalSold: {$sum: '$items.quantity'},
      },
    },

    {$sort: {totalSold: -1}},
    {$limit: 5},
    {
      $lookup: {
        from: 'products',
        localField: '_id',
        foreignField: '_id',
        as: 'product',
      },
    },
    {$unwind: '$product'},
    {
      $project: {
        productId: '$_id',
        name: '$product.name',
        totalSold: 1,
      },
    },
  ]);
};

export const getRevenueByDay = async () => {
  return Order.aggregate([
    {
      $group: {
        _id: {
          $dateToString: {
            format: '%Y-%m-%d',
            date: '$createdAt',
          },
        },
        revenue: {$sum: '$totalAmount'},
      },
    },
    {$sort: {_id: 1}},
  ]);
};

export const getCustomerSummary = async () => {
  return Order.aggregate([
    {
      $group: {
        _id: '$userId',
        totalSpent: {$sum: '$totalAmount'},
        totalOrders: {$sum: 1},
      },
    },
    {$sort: {totalSpent: -1}},
  ]);
};

export const findByOrderRequestId = async (key, userId) => {
  return Order.findOne({orderRequestId: key, userId});
};
