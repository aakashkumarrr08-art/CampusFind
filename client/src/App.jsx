import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { fetchItems, fetchStats, getApiErrorMessage } from './api/itemsApi';
import EmptyState from './components/EmptyState';
import FilterBar from './components/FilterBar';
import ItemCard from './components/ItemCard';
import ItemDetailsModal from './components/ItemDetailsModal';
import Navbar from './components/Navbar';
import PostItemModal from './components/PostItemModal';
import SkeletonGrid from './components/SkeletonGrid';
import StatsBar from './components/StatsBar';
import ToastContainer from './components/ToastContainer';

export default function App() {
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState({ total: 0, lost: 0, found: 0, resolved: 0 });

  const [statusTab, setStatusTab] = useState('All');
  const [category, setCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');

  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [toasts, setToasts] = useState([]);

  const toastTimersRef = useRef(new Map());
  const requestIdRef = useRef(0);

  const addToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setToasts((prev) => [...prev, { id, message, type }]);

    const timer = setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
      toastTimersRef.current.delete(id);
    }, 3500);

    toastTimersRef.current.set(id, timer);
  }, []);

  const dismissToast = useCallback((id) => {
    const timer = toastTimersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      toastTimersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  useEffect(() => {
    const timerMap = toastTimersRef.current;
    return () => {
      timerMap.forEach((timer) => clearTimeout(timer));
      timerMap.clear();
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const loadData = useCallback(async ({ silent = false } = {}) => {
    const requestId = ++requestIdRef.current;

    if (!silent) {
      setLoading(true);
    }
    setFetchError('');

    try {
      const [itemsData, statsData] = await Promise.all([
        fetchItems({ statusTab, category, search: debouncedSearch }),
        fetchStats(),
      ]);

      if (requestId !== requestIdRef.current) return;
      setItems(itemsData);
      setStats(statsData);
    } catch (error) {
      if (requestId !== requestIdRef.current) return;
      const message = getApiErrorMessage(
        error,
        'Unable to connect to the server. Make sure the backend is running.'
      );
      setFetchError(message);
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [statusTab, category, debouncedSearch]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function handleResetFilters() {
    setStatusTab('All');
    setCategory('All');
    setSearchQuery('');
    setDebouncedSearch('');
  }

  function handleItemCreated() {
    loadData({ silent: true });
  }

  function handleItemUpdated() {
    loadData({ silent: true });
  }

  function handleItemDeleted() {
    loadData({ silent: true });
  }

  const hasActiveFilters =
    statusTab !== 'All' || category !== 'All' || debouncedSearch.trim().length > 0;

  return (
    <div id="top" className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="pointer-events-none fixed inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_at_top,_rgba(99,102,241,0.12),_transparent_70%)]" />

      <Navbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenPostModal={() => setIsPostModalOpen(true)}
      />

      <main className="relative mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <StatsBar
          stats={stats}
          activeTab={statusTab}
          onSelectTab={setStatusTab}
        />

        <FilterBar
          statusTab={statusTab}
          onStatusChange={setStatusTab}
          category={category}
          onCategoryChange={setCategory}
          hasActiveFilters={hasActiveFilters}
          onResetFilters={handleResetFilters}
          resultCount={items.length}
          loading={loading}
        />

        {fetchError ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-500/30 bg-rose-950/20 px-6 py-12 text-center">
            <AlertTriangle className="h-8 w-8 text-rose-400" />
            <h2 className="mt-3 text-base font-semibold text-zinc-100">
              Could not load items
            </h2>
            <p className="mt-1 max-w-md text-sm text-zinc-400">{fetchError}</p>
            <button
              type="button"
              onClick={() => loadData()}
              className="mt-5 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-200 transition-colors hover:bg-zinc-800"
            >
              Try Again
            </button>
          </div>
        ) : loading ? (
          <SkeletonGrid />
        ) : items.length === 0 ? (
          <EmptyState
            hasActiveFilters={hasActiveFilters}
            totalItemsCount={stats.total}
            onOpenPostModal={() => setIsPostModalOpen(true)}
            onResetFilters={handleResetFilters}
          />
        ) : (
          <section
            aria-label="Reported items"
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {items.map((item) => (
              <ItemCard
                key={item._id}
                item={item}
                onSelect={setSelectedItem}
              />
            ))}
          </section>
        )}
      </main>

      <PostItemModal
        isOpen={isPostModalOpen}
        onClose={() => setIsPostModalOpen(false)}
        onCreated={handleItemCreated}
        onNotify={addToast}
      />

      <ItemDetailsModal
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
        onItemUpdated={handleItemUpdated}
        onItemDeleted={handleItemDeleted}
        onNotify={addToast}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
