import mongoose from 'mongoose';

const inventorySchema = new mongoose.Schema(
  {
    supplier_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Supplier',
      required: true
    },
    product_name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150
    },
    category: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    quantity: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: 'Quantity must be an integer'
      }
    },
    price: {
      type: Number,
      required: true,
      min: 0.01
    }
  },
  {
    timestamps: false
  }
);

// Index for search performance
inventorySchema.index({ product_name: 'text' });
inventorySchema.index({ supplier_id: 1 });
inventorySchema.index({ category: 1, price: 1 });

export const Inventory = mongoose.model('Inventory', inventorySchema, 'inventories');
