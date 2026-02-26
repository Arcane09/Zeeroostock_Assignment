const ResultsTable = ({ items, loading, error }) => {
  if (error) {
    return (
      <div className="mt-6 max-w-5xl mx-auto">
        <div className="rounded-2xl border border-red-500/40 bg-red-950/40 px-4 py-3 text-sm text-red-100">
          {error}
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="mt-10 flex justify-center">
        <div className="inline-flex items-center gap-3 rounded-2xl bg-slate-900/80 border border-slate-800/70 px-5 py-3 shadow-soft-xl backdrop-blur">
          <span className="h-5 w-5 rounded-full border-2 border-amber-400 border-t-transparent animate-spin" />
          <span className="text-sm text-slate-200">Loading live products...</span>
        </div>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="mt-10 flex justify-center">
        <div className="rounded-2xl bg-slate-900/80 border border-slate-800/70 px-6 py-5 text-center text-sm text-slate-300 shadow-soft-xl backdrop-blur">
          No results found. Try adjusting your filters or search term.
        </div>
      </div>
    );
  }

  return (
    <section className="mt-8">
      <div className="mx-auto max-w-5xl rounded-3xl bg-slate-900/80 border border-slate-800/70 shadow-soft-xl backdrop-blur-xl overflow-hidden">
        <div className="px-4 py-3 sm:px-6 flex items-center justify-between border-b border-slate-800/80">
          <p className="text-sm font-medium text-slate-200">
            Results <span className="text-slate-400">({items.length} items)</span>
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-800/80 text-sm">
            <thead className="bg-slate-900/90">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-slate-300 whitespace-nowrap">
                  Product
                </th>
                <th className="px-4 py-3 text-left font-medium text-slate-300 whitespace-nowrap">
                  Category
                </th>
                <th className="px-4 py-3 text-left font-medium text-slate-300 whitespace-nowrap">
                  Supplier
                </th>
                <th className="px-4 py-3 text-right font-medium text-slate-300 whitespace-nowrap">
                  Quantity
                </th>
                <th className="px-4 py-3 text-right font-medium text-slate-300 whitespace-nowrap">
                  Price
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 bg-slate-900/60">
              {items.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-slate-800/70 transition-colors"
                >
                  <td className="px-4 py-3 text-slate-100">
                    <div className="flex flex-col">
                      <span className="font-medium">{item.product_name}</span>
                      <span className="text-xs text-slate-400">
                        #{item.id} · Reserved for 2 mins on add-to-cart
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-300 whitespace-nowrap">
                    {item.category}
                  </td>
                  <td className="px-4 py-3 text-slate-300 whitespace-nowrap">
                    {item.supplier?.name}
                    <span className="text-xs text-slate-500"> · {item.supplier?.city}</span>
                  </td>
                  <td className="px-4 py-3 text-right text-slate-100 whitespace-nowrap">
                    {item.quantity}
                  </td>
                  <td className="px-4 py-3 text-right text-amber-300 whitespace-nowrap">
                    ${Number(item.price).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};

export default ResultsTable;

