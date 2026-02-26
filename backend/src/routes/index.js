import express from 'express';
import supplierRoutes from './supplierRoutes.js';
import inventoryRoutes from './inventoryRoutes.js';
import searchRoutes from './searchRoutes.js';

const router = express.Router();

router.use('/suppliers', supplierRoutes);
router.use('/inventory', inventoryRoutes);
router.use('/search', searchRoutes);

export default router;

