const categories = [
  { label: 'All categories', value: '' },
  { label: 'Electronics', value: 'Electronics' },
  { label: 'Accessories', value: 'Accessories' },
  { label: 'Furniture', value: 'Furniture' },
  { label: 'Storage', value: 'Storage' },
  { label: 'Computers', value: 'Computers' }
];

const FiltersBar = ({
  values,
  onChange,
  onSearchClick,
  isSearching
}) => {
  const handleInputChange = (field) => (event) => {
    onChange({
      ...values,
      [field]: event.target.value
    });
  };

  return (
    <section className="mt-4">
      <div className="mx-auto max-w-5xl rounded-3xl bg-slate-900/70 border border-slate-800/70 shadow-soft-xl backdrop-blur-xl px-4 py-4 sm:px-6 sm:py-5">
        <div className="grid gap-3 sm:grid-cols-5 items-end">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Search products
            </label>
            <input
              type="text"
              value={values.q}
              onChange={handleInputChange('q')}
              placeholder="e.g. wireless headphones"
              className="w-full rounded-xl bg-slate-900/80 border border-slate-700/70 px-3.5 py-2.5 text-sm text-slate-50 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400/80 focus:border-amber-300/80 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Category
            </label>
            <select
              value={values.category}
              onChange={handleInputChange('category')}
              className="w-full rounded-xl bg-slate-900/80 border border-slate-700/70 px-3.5 py-2.5 text-sm text-slate-50 focus:outline-none focus:ring-2 focus:ring-amber-400/80 focus:border-amber-300/80 transition-colors"
            >
              {categories.map((opt) => (
                <option key={opt.label} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Min price
            </label>
            <input
              type="number"
              min="0"
              value={values.minPrice}
              onChange={handleInputChange('minPrice')}
              placeholder="0"
              className="w-full rounded-xl bg-slate-900/80 border border-slate-700/70 px-3.5 py-2.5 text-sm text-slate-50 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400/80 focus:border-amber-300/80 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Max price
            </label>
            <input
              type="number"
              min="0"
              value={values.maxPrice}
              onChange={handleInputChange('maxPrice')}
              placeholder="1000"
              className="w-full rounded-xl bg-slate-900/80 border border-slate-700/70 px-3.5 py-2.5 text-sm text-slate-50 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400/80 focus:border-amber-300/80 transition-colors"
            />
          </div>

          <div className="flex sm:justify-end">
            <button
              type="button"
              onClick={onSearchClick}
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-2xl bg-amber-400 px-4 py-2.5 text-sm font-semibold text-slate-900 shadow-soft-xl shadow-amber-500/40 hover:bg-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 disabled:opacity-70 disabled:cursor-not-allowed transition-colors"
              disabled={isSearching}
            >
              {isSearching ? (
                <>
                  <span className="h-4 w-4 rounded-full border-2 border-slate-900 border-t-transparent animate-spin" />
                  <span>Searching...</span>
                </>
              ) : (
                <>
                  <span>Search</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FiltersBar;

