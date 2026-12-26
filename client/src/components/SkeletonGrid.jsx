export default function SkeletonGrid() {
  return (
    <div
      aria-label="Loading items"
      className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
    >
      {Array.from({ length: 8 }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse overflow-hidden rounded-2xl border border-zinc-800/80 bg-zinc-900/60"
        >
          <div className="aspect-[16/10] w-full bg-zinc-800/70" />
          <div className="space-y-3 p-4">
            <div className="h-5 w-3/4 rounded-md bg-zinc-800" />
            <div className="space-y-2">
              <div className="h-3.5 w-2/3 rounded bg-zinc-800/80" />
              <div className="h-3.5 w-1/2 rounded bg-zinc-800/80" />
            </div>
            <div className="flex items-center justify-between border-t border-zinc-800/80 pt-3">
              <div className="h-3.5 w-20 rounded bg-zinc-800/80" />
              <div className="h-7 w-24 rounded-lg bg-zinc-800" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
