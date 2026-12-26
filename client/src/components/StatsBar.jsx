import { AlertCircle, CheckCircle2, Layers, PackageCheck } from 'lucide-react';

const STAT_CARDS = [
  {
    key: 'total',
    tab: 'All',
    label: 'Total Items',
    icon: Layers,
    badgeClass: 'bg-zinc-800 text-zinc-200 border-zinc-700',
    iconClass: 'text-indigo-400',
    activeRing: 'border-indigo-500/60 bg-zinc-900',
  },
  {
    key: 'lost',
    tab: 'Lost',
    label: 'Lost',
    icon: AlertCircle,
    badgeClass: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
    iconClass: 'text-rose-400',
    activeRing: 'border-rose-500/50 bg-rose-950/20',
  },
  {
    key: 'found',
    tab: 'Found',
    label: 'Found',
    icon: PackageCheck,
    badgeClass: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    iconClass: 'text-emerald-400',
    activeRing: 'border-emerald-500/50 bg-emerald-950/20',
  },
  {
    key: 'resolved',
    tab: 'Resolved',
    label: 'Resolved',
    icon: CheckCircle2,
    badgeClass: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
    iconClass: 'text-sky-400',
    activeRing: 'border-sky-500/50 bg-sky-950/20',
  },
];

export default function StatsBar({ stats, activeTab, onSelectTab }) {
  return (
    <section aria-label="Database statistics" className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
      {STAT_CARDS.map((card) => {
        const Icon = card.icon;
        const value = stats?.[card.key] ?? 0;
        const isActive = activeTab === card.tab;

        return (
          <button
            key={card.key}
            type="button"
            onClick={() => onSelectTab(card.tab)}
            className={`group flex items-center justify-between rounded-2xl border p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-700 ${
              isActive
                ? card.activeRing
                : 'border-zinc-800/90 bg-zinc-900/70'
            }`}
          >
            <div>
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${card.badgeClass}`}
                >
                  {card.label}
                </span>
              </div>
              <p className="mt-2.5 text-2xl font-bold tracking-tight text-zinc-100 sm:text-3xl">
                {value}
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950/70 transition-colors group-hover:border-zinc-700">
              <Icon className={`h-5 w-5 ${card.iconClass}`} />
            </div>
          </button>
        );
      })}
    </section>
  );
}
