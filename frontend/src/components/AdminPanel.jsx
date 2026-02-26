import { useEffect, useState } from 'react';
import {
  fetchSuppliers,
  createSupplierApi,
  createInventoryApi
} from '../services/api.js';

const categories = [
  'Electronics',
  'Accessories',
  'Furniture',
  'Storage',
  'Computers'
];

const AdminPanel = ({ onInventoryCreated }) => {
  const [activeTab, setActiveTab] = useState('inventory');
  const [suppliers, setSuppliers] = useState([]);
  const [loadingSuppliers, setLoadingSuppliers] = useState(false);

  const [supplierForm, setSupplierForm] = useState({ name: '', city: '' });
  const [inventoryForm, setInventoryForm] = useState({
    supplier_id: '',
    product_name: '',
    category: '',
    quantity: '',
    price: ''
  });

  const [statusMessage, setStatusMessage] = useState('');
  const [statusType, setStatusType] = useState('success'); // 'success' | 'error'
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadSuppliers = async () => {
      try {
        setLoadingSuppliers(true);
        const result = await fetchSuppliers();
        if (result.success) {
          setSuppliers(result.data || []);
        } else {
          setStatusType('error');
          setStatusMessage(result.message || 'Failed to load suppliers.');
        }
      } catch (err) {
        setStatusType('error');
        setStatusMessage(
          err.response?.data?.message || err.message || 'Failed to load suppliers.'
        );
      } finally {
        setLoadingSuppliers(false);
      }
    };

    loadSuppliers();
  }, []);

  const handleSupplierChange = (field) => (e) => {
    setSupplierForm((prev) => ({
      ...prev,
      [field]: e.target.value
    }));
  };

  const handleInventoryChange = (field) => (e) => {
    setInventoryForm((prev) => ({
      ...prev,
      [field]: e.target.value
    }));
  };

  const handleCreateSupplier = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatusMessage('');

    try {
      const payload = {
        name: supplierForm.name.trim(),
        city: supplierForm.city.trim()
      };

      const result = await createSupplierApi(payload);

      if (result.success) {
        setStatusType('success');
        setStatusMessage('Supplier created successfully.');
        setSupplierForm({ name: '', city: '' });
        // Refresh suppliers list
        const refreshed = await fetchSuppliers();
        if (refreshed.success) {
          setSuppliers(refreshed.data || []);
        }
      } else {
        setStatusType('error');
        setStatusMessage(result.message || 'Failed to create supplier.');
      }
    } catch (err) {
      setStatusType('error');
      setStatusMessage(
        err.response?.data?.message || err.message || 'Failed to create supplier.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateInventory = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatusMessage('');

    try {
      const payload = {
        supplier_id: inventoryForm.supplier_id,
        product_name: inventoryForm.product_name.trim(),
        category: inventoryForm.category.trim(),
        quantity: Number(inventoryForm.quantity),
        price: Number(inventoryForm.price)
      };

      const result = await createInventoryApi(payload);

      if (result.success) {
        setStatusType('success');
        setStatusMessage('Inventory item created successfully.');
        setInventoryForm({
          supplier_id: '',
          product_name: '',
          category: '',
          quantity: '',
          price: ''
        });
        if (onInventoryCreated) {
          onInventoryCreated();
        }
      } else {
        setStatusType('error');
        setStatusMessage(result.message || 'Failed to create inventory item.');
      }
    } catch (err) {
      setStatusType('error');
      setStatusMessage(
        err.response?.data?.message || err.message || 'Failed to create inventory item.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const renderStatus = () => {
    if (!statusMessage) return null;
    const colorClasses =
      statusType === 'success'
        ? 'border-emerald-500/50 bg-emerald-900/40 text-emerald-100'
        : 'border-red-500/50 bg-red-900/40 text-red-100';

    return (
      <div className={`mt-3 rounded-xl border px-3 py-2 text-xs ${colorClasses}`}>
        {statusMessage}
      </div>
    );
  };

  return (
    <section className="mt-12 max-w-5xl mx-auto">
      <div className="flex items-baseline justify-between mb-4">
        <h2 className="text-sm font-semibold text-slate-100 tracking-tight">
          Admin: Manage suppliers & inventory
        </h2>
        <p className="text-xs text-slate-500">
          These forms call the same APIs used in the assignment: <code>POST /suppliers</code>{' '}
          and <code>POST /inventory</code>.
        </p>
      </div>

      <div className="rounded-3xl bg-slate-900/80 border border-slate-800/80 shadow-soft-xl backdrop-blur-xl p-4 sm:p-6">
        <div className="flex gap-2 mb-6">
          <button
            type="button"
            onClick={() => setActiveTab('inventory')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              activeTab === 'inventory'
                ? 'bg-amber-400 text-slate-900 shadow-soft-xl shadow-amber-500/40'
                : 'bg-slate-800/80 text-slate-200 hover:bg-slate-700/80'
            }`}
          >
            Add inventory item
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('supplier')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              activeTab === 'supplier'
                ? 'bg-amber-400 text-slate-900 shadow-soft-xl shadow-amber-500/40'
                : 'bg-slate-800/80 text-slate-200 hover:bg-slate-700/80'
            }`}
          >
            Add supplier
          </button>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Inventory form */}
          <form
            onSubmit={handleCreateInventory}
            className="rounded-2xl bg-slate-950/40 border border-slate-800/80 p-4 space-y-3"
          >
            <h3 className="text-xs font-semibold text-slate-100">
              New inventory item
            </h3>

            <div className="space-y-1">
              <label className="block text-[11px] font-medium text-slate-300">
                Supplier
              </label>
              <select
                className="w-full rounded-xl bg-slate-900/80 border border-slate-700/70 px-3 py-2 text-xs text-slate-50"
                value={inventoryForm.supplier_id}
                onChange={handleInventoryChange('supplier_id')}
                required
              >
                <option value="">
                  {loadingSuppliers ? 'Loading suppliers...' : 'Select supplier'}
                </option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} · {s.city}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-medium text-slate-300">
                Product name
              </label>
              <input
                type="text"
                className="w-full rounded-xl bg-slate-900/80 border border-slate-700/70 px-3 py-2 text-xs text-slate-50"
                value={inventoryForm.product_name}
                onChange={handleInventoryChange('product_name')}
                required
                placeholder="e.g. Wireless Keyboard"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-medium text-slate-300">
                Category
              </label>
              <select
                className="w-full rounded-xl bg-slate-900/80 border border-slate-700/70 px-3 py-2 text-xs text-slate-50"
                value={inventoryForm.category}
                onChange={handleInventoryChange('category')}
                required
              >
                <option value="">Select category</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-[11px] font-medium text-slate-300">
                  Quantity
                </label>
                <input
                  type="number"
                  min="0"
                  className="w-full rounded-xl bg-slate-900/80 border border-slate-700/70 px-3 py-2 text-xs text-slate-50"
                  value={inventoryForm.quantity}
                  onChange={handleInventoryChange('quantity')}
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[11px] font-medium text-slate-300">
                  Price (USD)
                </label>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  className="w-full rounded-xl bg-slate-900/80 border border-slate-700/70 px-3 py-2 text-xs text-slate-50"
                  value={inventoryForm.price}
                  onChange={handleInventoryChange('price')}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="mt-2 inline-flex items-center justify-center rounded-xl bg-amber-400 px-4 py-2 text-xs font-semibold text-slate-900 shadow-soft-xl shadow-amber-500/40 hover:bg-amber-300 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
              disabled={submitting}
            >
              {submitting && activeTab === 'inventory' ? 'Saving…' : 'Save inventory item'}
            </button>
          </form>

          {/* Supplier form */}
          <form
            onSubmit={handleCreateSupplier}
            className="rounded-2xl bg-slate-950/40 border border-slate-800/80 p-4 space-y-3"
          >
            <h3 className="text-xs font-semibold text-slate-100">
              New supplier
            </h3>

            <div className="space-y-1">
              <label className="block text-[11px] font-medium text-slate-300">
                Supplier name
              </label>
              <input
                type="text"
                className="w-full rounded-xl bg-slate-900/80 border border-slate-700/70 px-3 py-2 text-xs text-slate-50"
                value={supplierForm.name}
                onChange={handleSupplierChange('name')}
                required
                placeholder="e.g. Nova Supplies"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-medium text-slate-300">
                City
              </label>
              <input
                type="text"
                className="w-full rounded-xl bg-slate-900/80 border border-slate-700/70 px-3 py-2 text-xs text-slate-50"
                value={supplierForm.city}
                onChange={handleSupplierChange('city')}
                required
                placeholder="e.g. New York"
              />
            </div>

            <button
              type="submit"
              className="mt-2 inline-flex items-center justify-center rounded-xl bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-100 hover:bg-slate-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
              disabled={submitting}
            >
              {submitting && activeTab === 'supplier' ? 'Saving…' : 'Save supplier'}
            </button>
          </form>
        </div>

        {renderStatus()}
      </div>
    </section>
  );
};

export default AdminPanel;

