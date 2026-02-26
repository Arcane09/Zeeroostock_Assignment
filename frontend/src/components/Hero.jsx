const Hero = ({ onPrimaryAction }) => {
  return (
    <section className="relative text-center py-10 sm:py-14">
      <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-900/70 border border-slate-700/60 shadow-soft-xl backdrop-blur">
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-amber-400 text-slate-900 text-sm font-semibold shadow-lg">
          ⚡
        </span>
        <span className="text-xs sm:text-sm font-medium tracking-wide text-amber-200">
          INVENTORY SEARCH ASSIGNMENT
        </span>
      </div>

      <h1 className="mt-6 text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight text-slate-50">
        Search surplus inventory across suppliers
      </h1>
      <p className="mt-4 max-w-2xl mx-auto text-sm sm:text-base text-slate-300">
        Zeerostock allows buyers to discover surplus stock across multiple suppliers. Use the API-backed
        filters below to search by product name, category, and price range, and see results in real time.
      </p>

      <div className="mt-8 flex justify-center">
        <button
          type="button"
          onClick={onPrimaryAction}
          className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-7 py-3 text-sm sm:text-base font-semibold text-slate-900 shadow-soft-xl shadow-amber-500/40 hover:bg-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 transition-colors"
        >
          <span>Run search</span>
        </button>
      </div>
    </section>
  );
};

export default Hero;

