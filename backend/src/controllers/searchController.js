import { Inventory } from '../models/Inventory.js';
import { Supplier } from '../models/Supplier.js';

export const searchInventory = async (req, res) => {
  const {
    q,
    category,
    minPrice,
    maxPrice,
    limit = 50,
    offset = 0
  } = req.query;

  const query = {};

  // Case-insensitive product name search
  if (q && q.trim() !== '') {
    query.product_name = { $regex: q.trim(), $options: 'i' };
  }

  // Category filter
  if (category && category.trim() !== '') {
    query.category = category.trim();
  }

  // Price range validation
  const min = minPrice ? Number(minPrice) : null;
  const max = maxPrice ? Number(maxPrice) : null;

  if (min != null && max != null && min > max) {
    return res.status(400).json({
      success: false,
      message: 'Invalid price range: minPrice cannot be greater than maxPrice'
    });
  }

  // Price filters
  if (min != null || max != null) {
    query.price = {};
    if (min != null) {
      query.price.$gte = min;
    }
    if (max != null) {
      query.price.$lte = max;
    }
  }

  const numericLimit = Math.min(Number(limit) || 50, 100);
  const numericOffset = Number(offset) || 0;

  try {
    const items = await Inventory.find(query)
      .populate('supplier_id', 'name city')
      .select('_id product_name category quantity price supplier_id')
      .sort({ product_name: 1 })
      .limit(numericLimit)
      .skip(numericOffset)
      .lean();

    // Transform to match expected format (supplier_id -> supplier)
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
        product_name: item.product_name,
        category: item.category,
        quantity: item.quantity,
        price: item.price,
        supplier_id: supplierId,
        supplier: supplier
      };
    });

    return res.json({
      success: true,
      count: transformedItems.length,
      data: transformedItems
    });
  } catch (error) {
    throw error;
  }
};
