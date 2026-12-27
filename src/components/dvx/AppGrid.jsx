import AppCard from "@/components/dvx/AppCard";
import EmptyState from "@/components/dvx/EmptyState";
import { cn } from "@/lib/utils";

export function AppGridSkeleton({ count = 8 }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="rounded-2xl border border-border/70 bg-card/60 p-3">
          <div className="dvx-skeleton aspect-square rounded-xl" />
          <div className="dvx-skeleton mt-3 h-3 w-3/4 rounded-full" />
          <div className="dvx-skeleton mt-2 h-2.5 w-1/2 rounded-full" />
        </div>
      ))}
    </div>
  );
}

export default function AppGrid({ items = [], isLoading = false, skeletonCount = 8, empty, className }) {
  if (isLoading) return <AppGridSkeleton count={skeletonCount} />;

  if (!items.length) {
    return empty ? <EmptyState {...empty} /> : null;
  }

  return (
    <div className={cn("grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5", className)}>
      {items.map((item) => (
        <AppCard key={item.id} item={item} />
      ))}
    </div>
  );
}