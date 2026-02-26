import { Supplier } from '../models/Supplier.js';

export const createSupplier = async (req, res) => {
  const { name, city } = req.body;

  const supplier = await Supplier.create({ name, city });

  return res.status(201).json({
    success: true,
    data: {
      id: String(supplier._id),
      name: supplier.name,
      city: supplier.city
    }
  });
};

export const getSuppliers = async (req, res) => {
  const suppliers = await Supplier.find().sort({ name: 1 }).lean();

  const data = suppliers.map((s) => ({
    id: String(s._id),
    name: s.name,
    city: s.city
  }));

  return res.json({
    success: true,
    count: data.length,
    data
  });
};
