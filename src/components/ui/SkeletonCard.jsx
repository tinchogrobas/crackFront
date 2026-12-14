/** Placeholder con la misma forma que ProductCard, con brillo que barre. */
export default function SkeletonCard() {
  return (
    <div className="rounded-[18px] bg-white ring-1 ring-black/[0.06] overflow-hidden" aria-hidden="true">
      <div className="aspect-[4/5] skeleton-shimmer" />
      <div className="px-3.5 sm:px-5 pt-4 pb-4 sm:pb-5 space-y-2.5">
        <div className="h-2.5 w-16 rounded-full skeleton-shimmer" />
        <div className="h-4 w-4/5 rounded-full skeleton-shimmer" />
        <div className="h-4 w-20 rounded-full skeleton-shimmer" />
        <div className="h-10 sm:h-11 w-full rounded-full skeleton-shimmer mt-4" />
      </div>
    </div>
  );
}
