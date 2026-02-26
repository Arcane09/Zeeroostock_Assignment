import { Inventory } from '../models/Inventory.js';
import { Supplier } from '../models/Supplier.js';

export const createInventory = async (req, res) => {
  const { supplier_id, product_name, category, quantity, price } = req.body;

  // Verify supplier exists
  const supplierExists = await Supplier.findById(supplier_id);
  if (!supplierExists) {
    return res.status(404).json({
      success: false,
      message: 'Supplier not found'
    });
  }

  const item = await Inventory.create({
    supplier_id,
    product_name,
    category,
    quantity,
    price
  });

  const populatedItem = await Inventory.findById(item._id)
    .populate('supplier_id', 'name city')
    .lean();

  const supplierId = populatedItem.supplier_id?._id 
    ? String(populatedItem.supplier_id._id) 
    : (populatedItem.supplier_id ? String(populatedItem.supplier_id) : null);

  const supplierData = populatedItem.supplier_id && typeof populatedItem.supplier_id === 'object' && populatedItem.supplier_id.name
    ? {
        id: String(populatedItem.supplier_id._id),
        name: populatedItem.supplier_id.name,
        city: populatedItem.supplier_id.city
      }
    : null;

  return res.status(201).json({
    success: true,
    data: {
      id: String(populatedItem._id),
      supplier_id: supplierId,
      product_name: populatedItem.product_name,
      category: populatedItem.category,
      quantity: populatedItem.quantity,
      price: populatedItem.price,
      supplier: supplierData
    }
  });
};

export const getInventory = async (req, res) => {
  const items = await Inventory.find()
    .populate('supplier_id', 'name city')
    .sort({ _id: 1 })
    .lean();

  const transformedItems = items.map((item) => {
    const supplierId = item.supplier_id?._id 
      ? String(item.supplier_id._id) 
      : (item.supplier_id ? String(item.supplier_id) : null);
    
    const supplier = item.supplier_id && typeof item.supplier_id === 'object' && item.supplier_id.name
      ? {
          id: String(item.supplier_id._id),
          name: item.supplier_id.name,
          city: item.supplier_id.city
        }
      : null;

    return {
      id: String(item._id),
      supplier_id: supplierId,
      product_name: item.product_name,
      category: item.category,
      quantity: item.quantity,
      price: item.price,
      supplier: supplier
    };
  });

  return res.json({
    success: true,
    count: transformedItems.length,
    data: transformedItems
  });
};

export const getInventoryGrouped = async (req, res) => {
  // Use MongoDB aggregation pipeline to group by supplier and calculate total value
  const grouped = await Inventory.aggregate([
    {
      $group: {
        _id: '$supplier_id',
        total_value: {
          $sum: { $multiply: ['$quantity', '$price'] }
        }
      }
    },
    {
      $sort: { total_value: -1 }
    }
  ]);

  // Get supplier details and items for each group
  const response = await Promise.all(
    grouped.map(async (group) => {
      const supplier = await Supplier.findById(group._id).lean();
      const items = await Inventory.find({ supplier_id: group._id })
        .select('product_name category quantity price')
        .sort({ _id: 1 })
        .lean();

      return {
        supplier_id: String(group._id),
        supplier_name: supplier?.name || 'Unknown',
        total_value: group.total_value,
        items: items.map((item) => ({
          id: String(item._id),
          product_name: item.product_name,
          category: item.category,
          quantity: item.quantity,
          price: item.price
        }))
      };
    })
  );

  return res.json(response);
};
