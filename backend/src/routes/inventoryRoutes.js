import express from 'express';
import { body } from 'express-validator';
import {
  createInventory,
  getInventory,
  getInventoryGrouped
} from '../controllers/inventoryController.js';
import { validate } from '../middleware/validation.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { Supplier } from '../models/Supplier.js';

const router = express.Router();

router.post(
  '/',
  validate([
    body('supplier_id')
      .isMongoId()
      .withMessage('Valid MongoDB ObjectId for supplier_id is required')
      .bail()
      .custom(async (value) => {
        const supplier = await Supplier.findById(value);
        if (!supplier) {
          return Promise.reject('Supplier does not exist');
        }
        return true;
      }),
    body('product_name')
      .isString()
      .trim()
      .notEmpty()
      .withMessage('Product name is required'),
    body('category')
      .isString()
      .trim()
      .notEmpty()
      .withMessage('Category is required'),
    body('quantity')
      .isInt({ min: 0 })
      .withMessage('Quantity must be >= 0'),
    body('price').isFloat({ gt: 0 }).withMessage('Price must be > 0')
  ]),
  asyncHandler(createInventory)
);

router.get('/', asyncHandler(getInventory));
router.get('/grouped', asyncHandler(getInventoryGrouped));

export default router;

