import { useState } from 'react';
import { ArrowUpRight, Calendar, CheckCircle2, ImageOff, MapPin, User } from 'lucide-react';
import { resolveImageUrl } from '../api/itemsApi';
import { formatDate } from '../utils/formatters';

export default function ItemCard({ item, onSelect }) {
  const [imageError, setImageError] = useState(false);
  const resolvedImage = resolveImageUrl(item.imageUrl);
  const hasImage = Boolean(resolvedImage) && !imageError;
  const isResolved = item.status === 'Resolved';
  const isLost = item.type === 'Lost';

  return (
    <article
      onClick={() => onSelect(item)}
      className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-zinc-800/90 bg-zinc-900/75 transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-700 hover:bg-zinc-900 hover:shadow-xl hover:shadow-black/40"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-zinc-800/80 bg-zinc-950/90">
        {hasImage ? (
          <img
            src={resolvedImage}
            alt={item.title}
            loading="lazy"
            onError={() => setImageError(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[radial-gradient(circle_at_top,_rgba(99,102,241,0.08),_transparent_70%)] text-zinc-600">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-800/90 bg-zinc-900/80">
              <ImageOff className="h-5 w-5 text-zinc-500" />
            </div>
            <span className="text-xs font-medium text-zinc-500">No photo provided</span>
          </div>
        )}

        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          {isResolved ? (
            <>
              <span className="inline-flex items-center gap-1 rounded-full border border-sky-500/40 bg-zinc-950/85 px-2.5 py-1 text-xs font-semibold text-sky-400 backdrop-blur-md">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Resolved
              </span>
              <span
                className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium backdrop-blur-md ${
                  isLost
                    ? 'border-rose-500/30 bg-zinc-950/80 text-rose-300'
                    : 'border-emerald-500/30 bg-zinc-950/80 text-emerald-300'
                }`}
              >
                {item.type}
              </span>
            </>
          ) : (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold backdrop-blur-md ${
                isLost
                  ? 'border-rose-500/40 bg-zinc-950/85 text-rose-400'
                  : 'border-emerald-500/40 bg-zinc-950/85 text-emerald-400'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isLost ? 'bg-rose-400' : 'bg-emerald-400'
                }`}
              />
              {item.type}
            </span>
          )}
        </div>

        <span className="absolute right-3 top-3 rounded-full border border-zinc-700/80 bg-zinc-950/80 px-2.5 py-1 text-[11px] font-medium text-zinc-300 backdrop-blur-md">
          {item.category}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-1 text-base font-semibold text-zinc-100 transition-colors group-hover:text-white">
          {item.title}
        </h3>

        <div className="mt-3 space-y-1.5 text-xs text-zinc-400">
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
            <span className="line-clamp-1">{item.location}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
            <span>{formatDate(item.date)}</span>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-zinc-800/80 pt-3">
          <span className="inline-flex items-center gap-1.5 text-xs text-zinc-400">
            <User className="h-3.5 w-3.5 text-zinc-500" />
            <span className="max-w-[120px] truncate">{item.contactName}</span>
          </span>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(item);
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-zinc-800/80 px-2.5 py-1.5 text-xs font-medium text-zinc-200 transition-colors group-hover:bg-indigo-500/20 group-hover:text-indigo-300"
          >
            <span>View Details</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
        </div>
      </div>
    </article>
  );
}
