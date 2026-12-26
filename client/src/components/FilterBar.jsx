import {
  BookOpen,
  CreditCard,
  CupSoda,
  KeyRound,
  Laptop,
  LayoutGrid,
  Package,
  RotateCcw,
  Wallet,
} from 'lucide-react';
import { CATEGORY_FILTERS, STATUS_TABS } from '../constants/categories';

const CATEGORY_ICONS = {
  All: LayoutGrid,
  'ID Card': CreditCard,
  Electronics: Laptop,
  Keys: KeyRound,
  Wallet: Wallet,
  Bottle: CupSoda,
  Books: BookOpen,
  Other: Package,
};

export default function FilterBar({
  statusTab,
  onStatusChange,
  category,
  onCategoryChange,
  hasActiveFilters,
  onResetFilters,
  resultCount,
  loading,
}) {
  return (
    <section aria-label="Filter items" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Filter by status"
          className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-zinc-800/90 bg-zinc-900/80 p-1"
        >
          {STATUS_TABS.map((tab) => {
            const isActive = statusTab === tab;
            return (
              <button
                key={tab}
                role="tab"
                aria-selected={isActive}
                type="button"
                onClick={() => onStatusChange(tab)}
                className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-zinc-800 text-zinc-100 shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3 text-sm text-zinc-400">
          {!loading && (
            <span>
              Showing <strong className="font-semibold text-zinc-200">{resultCount}</strong>{' '}
              {resultCount === 1 ? 'item' : 'items'}
            </span>
          )}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-700 hover:bg-zinc-800 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {CATEGORY_FILTERS.map((cat) => {
          const Icon = CATEGORY_ICONS[cat] || Package;
          const isActive = category === cat;

          return (
            <button
              key={cat}
              type="button"
              onClick={() => onCategoryChange(cat)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all duration-150 sm:text-sm ${
                isActive
                  ? 'border-indigo-500/60 bg-indigo-500/15 text-indigo-300 shadow-sm shadow-indigo-500/10'
                  : 'border-zinc-800 bg-zinc-900/70 text-zinc-400 hover:border-zinc-700 hover:bg-zinc-800/80 hover:text-zinc-200'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{cat}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
