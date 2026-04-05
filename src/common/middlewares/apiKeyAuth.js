import mongoose from 'mongoose';
import {CustomError} from '../errors/customError.js';
import dotenv from 'dotenv';

dotenv.config();

const API_KEYS = new Map([
  [
    process.env.CUSTOMER_API_KEY,
    {
      id: new mongoose.Types.ObjectId('64f1a2b3c4d5e6f789000001'),
      role: 'customer',
    },
  ],
  [
    process.env.ADMIN_API_KEY,
    {
      id: new mongoose.Types.ObjectId('64f1a2b3c4d5e6f789000002'),
      role: 'admin',
    },
  ],
]);

export const apiKeyAuth = (req, res, next) => {
  const key = req.headers['x-api-key'];

  if (!key || !API_KEYS.has(key)) {
    throw new CustomError('Unauthorized: Invalid API Key', 401);
  }

  req.user = API_KEYS.get(key);
  next();
};
