import { Inbox, Plus, RotateCcw, SearchX } from 'lucide-react';

export default function EmptyState({
  hasActiveFilters,
  totalItemsCount,
  onOpenPostModal,
  onResetFilters,
}) {
  const isDatabaseEmpty = totalItemsCount === 0 || !hasActiveFilters;

  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/40 px-6 py-16 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-900 text-indigo-400 shadow-inner">
        {isDatabaseEmpty ? <Inbox className="h-7 w-7" /> : <SearchX className="h-7 w-7" />}
      </div>

      <h2 className="mt-4 text-lg font-semibold text-zinc-100">
        {isDatabaseEmpty ? 'No items reported yet' : 'No matching items found'}
      </h2>

      <p className="mt-1.5 max-w-md text-sm text-zinc-400">
        {isDatabaseEmpty
          ? 'Start by reporting a lost belonging or a found item on campus so fellow students can reconnect.'
          : 'No reported items match your current search or filter selection.'}
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {!isDatabaseEmpty && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:bg-zinc-800"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Clear Filters</span>
          </button>
        )}

        <button
          type="button"
          onClick={onOpenPostModal}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-indigo-400"
        >
          {isDatabaseEmpty ? (
            <span>+ Post First Item</span>
          ) : (
            <>
              <Plus className="h-4 w-4" />
              <span>Post Item</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
