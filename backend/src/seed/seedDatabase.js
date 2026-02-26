import { Supplier } from '../models/Supplier.js';
import { Inventory } from '../models/Inventory.js';

/**
 * Seed the database with initial suppliers and inventory.
 *
 * @param {Object} options
 * @param {boolean} [options.force=false] - When true, clears existing data and reseeds.
 *                                          When false, seeds only if collections are empty.
 */
export async function seedDatabase({ force = false } = {}) {
  if (!force) {
    const inventoryCount = await Inventory.estimatedDocumentCount();
    const supplierCount = await Supplier.estimatedDocumentCount();

    if (inventoryCount > 0 || supplierCount > 0) {
      console.log(
        `Seed skipped: suppliers=${supplierCount}, inventory=${inventoryCount} (already populated).`
      );
      return;
    }
  }

  console.log('Seeding database with initial suppliers and inventory...');

  await Inventory.deleteMany({});
  await Supplier.deleteMany({});

  const suppliers = await Supplier.insertMany([
    { name: 'Nova Supplies', city: 'New York' },
    { name: 'Aurora Traders', city: 'San Francisco' },
    { name: 'Zenith Wholesale', city: 'Chicago' }
  ]);

  const [s1, s2, s3] = suppliers;

  await Inventory.insertMany([
    {
      supplier_id: s1._id,
      product_name: 'Wireless Noise-Canceling Headphones',
      category: 'Electronics',
      quantity: 25,
      price: 199.99
    },
    {
      supplier_id: s1._id,
      product_name: '4K Ultra HD Monitor 27"',
      category: 'Electronics',
      quantity: 15,
      price: 329.0
    },
    {
      supplier_id: s1._id,
      product_name: 'Mechanical Gaming Keyboard',
      category: 'Accessories',
      quantity: 40,
      price: 89.5
    },
    {
      supplier_id: s2._id,
      product_name: 'Ergonomic Office Chair',
      category: 'Furniture',
      quantity: 10,
      price: 259.99
    },
    {
      supplier_id: s2._id,
      product_name: 'Standing Desk Converter',
      category: 'Furniture',
      quantity: 18,
      price: 149.99
    },
    {
      supplier_id: s2._id,
      product_name: 'USB-C Hub 8-in-1',
      category: 'Accessories',
      quantity: 60,
      price: 49.99
    },
    {
      supplier_id: s2._id,
      product_name: 'Laptop Sleeve 15.6"',
      category: 'Accessories',
      quantity: 80,
      price: 24.99
    },
    {
      supplier_id: s3._id,
      product_name: 'Portable SSD 1TB',
      category: 'Storage',
      quantity: 30,
      price: 139.99
    },
    {
      supplier_id: s3._id,
      product_name: 'Portable SSD 2TB',
      category: 'Storage',
      quantity: 20,
      price: 249.99
    },
    {
      supplier_id: s3._id,
      product_name: 'Business Laptop 14"',
      category: 'Computers',
      quantity: 12,
      price: 1099.0
    },
    {
      supplier_id: s3._id,
      product_name: 'Wireless Mouse',
      category: 'Accessories',
      quantity: 75,
      price: 29.99
    },
    {
      supplier_id: s1._id,
      product_name: 'USB-C Charging Cable 2m',
      category: 'Accessories',
      quantity: 120,
      price: 14.99
    },
    {
      supplier_id: s1._id,
      product_name: 'Bluetooth Speaker',
      category: 'Electronics',
      quantity: 35,
      price: 79.99
    },
    {
      supplier_id: s2._id,
      product_name: 'Webcam 1080p',
      category: 'Electronics',
      quantity: 50,
      price: 59.99
    },
    {
      supplier_id: s3._id,
      product_name: 'Noise-Isolating Earbuds',
      category: 'Electronics',
      quantity: 90,
      price: 39.99
    }
  ]);

  console.log('Seed completed.');
}

