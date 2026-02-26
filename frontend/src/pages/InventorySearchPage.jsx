import { useEffect, useState } from 'react';
import Hero from '../components/Hero.jsx';
import FiltersBar from '../components/FiltersBar.jsx';
import ResultsTable from '../components/ResultsTable.jsx';
import AdminPanel from '../components/AdminPanel.jsx';
import { searchInventory } from '../services/api.js';
import { useDebouncedValue } from '../hooks/useDebouncedValue.js';

const defaultFilters = {
  q: '',
  category: '',
  minPrice: '',
  maxPrice: ''
};

const InventorySearchPage = () => {
  const [filters, setFilters] = useState(defaultFilters);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const debouncedFilters = useDebouncedValue(filters, 500);

  const runSearch = async (activeFilters = filters) => {
    setLoading(true);
    setError(null);

    try {
      const params = {
        q: activeFilters.q || undefined,
        category: activeFilters.category || undefined,
        minPrice: activeFilters.minPrice || undefined,
        maxPrice: activeFilters.maxPrice || undefined
      };

      const result = await searchInventory(params);

      if (result.success) {
        setItems(result.data || []);
      } else {
        setError(result.message || 'Search failed');
        setItems([]);
      }
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.message ||
        'Something went wrong while fetching inventory.';
      setError(message);
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  // Debounced auto-search
  useEffect(() => {
    runSearch(debouncedFilters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedFilters]);

  const handlePrimaryAction = () => {
    runSearch();
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-950 to-slate-900 text-slate-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-16">
        {/* Top nav */}
        <header className="flex items-center justify-between pt-6 sm:pt-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 shadow-soft-xl border border-slate-700/60">
              <span className="text-amber-400 text-xl">⚡</span>
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-semibold tracking-tight text-slate-50">
                Zeerostock
              </span>
              <span className="text-xs text-slate-400">
                Inventory Search (Assignment A & B)
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              className="hidden sm:inline-flex items-center rounded-full border border-slate-700/80 bg-slate-900/70 px-4 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800/80 transition-colors"
            >
              Storefront
            </button>
            <button
              type="button"
              className="inline-flex items-center rounded-full border border-slate-700/80 bg-slate-900/70 px-4 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800/80 transition-colors"
            >
              Login
            </button>
          </div>
        </header>

        {/* Hero */}
        <Hero onPrimaryAction={handlePrimaryAction} />

        {/* Filters */}
        <FiltersBar
          values={filters}
          onChange={setFilters}
          onSearchClick={handlePrimaryAction}
          isSearching={loading}
        />

        {/* Results */}
        <ResultsTable items={items} loading={loading} error={error} />

        {/* Admin panel: use APIs to add suppliers and inventory */}
        <AdminPanel onInventoryCreated={() => runSearch(filters)} />
      </div>
    </div>
  );
};

export default InventorySearchPage;

