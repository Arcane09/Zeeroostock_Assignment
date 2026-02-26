import express from 'express';
import { body } from 'express-validator';
import { createSupplier, getSuppliers } from '../controllers/supplierController.js';
import { validate } from '../middleware/validation.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = express.Router();

router.get('/', asyncHandler(getSuppliers));

router.post(
  '/',
  validate([
    body('name').isString().trim().notEmpty().withMessage('Name is required'),
    body('city').isString().trim().notEmpty().withMessage('City is required')
  ]),
  asyncHandler(createSupplier)
);

export default router;
