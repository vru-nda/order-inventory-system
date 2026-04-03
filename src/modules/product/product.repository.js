import {Product} from './product.model.js';

export const createProduct = async (data) => {
  return Product.create(data);
};

export const findProducts = async ({filter, skip, limit}) => {
  return Product.find(filter).skip(skip).limit(limit).sort({createdAt: -1});
};

export const countProducts = async (filter) => {
  return Product.countDocuments(filter);
};

export const updateProductById = async (id, data) => {
  return Product.findByIdAndUpdate(id, data, {new: true});
};
