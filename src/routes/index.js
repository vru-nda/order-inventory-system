import express from 'express';
import productRoutes from '../modules/product/product.routes.js';
import inventoryRoutes from '../modules/inventory/inventory.routes.js';

const router = express.Router();

router.use('/products', productRoutes);
router.use('/inventory', inventoryRoutes);

router.get('/', (req, res) => {
  res.json({message: 'API working'});
});

export default router;
