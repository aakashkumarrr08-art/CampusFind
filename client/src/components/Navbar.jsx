import { useEffect, useRef } from 'react';
import { Compass, Plus, Search, X } from 'lucide-react';

export default function Navbar({ searchQuery, onSearchChange, onOpenPostModal }) {
  const searchInputRef = useRef(null);

  useEffect(() => {
    function handleKeyDown(event) {
      const tag = event.target?.tagName?.toLowerCase();
      const isTyping = tag === 'input' || tag === 'textarea' || tag === 'select';
      if (event.key === '/' && !isTyping) {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-800/80 bg-zinc-950/85 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 py-3.5 md:flex-nowrap">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-3 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/20">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-lg font-bold tracking-tight text-zinc-100">
                CampusFind
              </span>
              <span className="hidden text-xs text-zinc-400 sm:block">
                Campus Lost &amp; Found Portal
              </span>
            </div>
          </a>

          <div className="order-3 w-full md:order-2 md:max-w-md lg:max-w-lg">
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-zinc-400" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search items, locations, categories..."
                aria-label="Search lost and found items"
                className="w-full rounded-xl border border-zinc-800 bg-zinc-900/90 py-2.5 pl-10 pr-10 text-sm text-zinc-100 placeholder-zinc-500 transition-colors focus:border-indigo-500/70 focus:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 rounded-lg p-1 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-200"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : (
                <kbd className="pointer-events-none absolute right-3 hidden rounded border border-zinc-700/80 bg-zinc-800/80 px-1.5 py-0.5 text-[11px] font-medium text-zinc-400 sm:inline-block">
                  /
                </kbd>
              )}
            </div>
          </div>

          <div className="order-2 md:order-3">
            <button
              type="button"
              onClick={onOpenPostModal}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-indigo-400 active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
            >
              <Plus className="h-4 w-4" />
              <span>Post Item</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
