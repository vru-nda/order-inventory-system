import {CustomError} from '../../common/errors/customError.js';
import * as productRepo from './product.repository.js';

export const createProduct = async (data) => {
  if (!data.name || !data.price) {
    throw new CustomError('Name and price are required', 400);
  }

  return productRepo.createProduct(data);
};

export const getProducts = async (query) => {
  const page = parseInt(query.page) || 1;
  const limit = parseInt(query.limit) || 10;
  const skip = (page - 1) * limit;

  let filter = {isActive: true};

  if (query.search) {
    filter.$text = {$search: query.search};
  }

  const [products, total] = await Promise.all([
    productRepo.findProducts({filter, skip, limit}),
    productRepo.countProducts(filter),
  ]);

  return {
    data: products,
    meta: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
};

export const updateProduct = async (id, data) => {
  const updated = await productRepo.updateProductById(id, data);

  if (!updated) {
    throw new CustomError('Product not found', 404);
  }

  return updated;
};
