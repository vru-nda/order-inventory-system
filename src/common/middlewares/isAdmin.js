import {CustomError} from '../errors/customError.js';

export const isAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    throw new CustomError('Forbidden: Admins only', 403);
  }
  next();
};
