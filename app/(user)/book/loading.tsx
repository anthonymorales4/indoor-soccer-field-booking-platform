import { Skeleton } from '@/components/ui/skeleton';

export default function BookLoading() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-80" />
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Calendar skeleton */}
        <Skeleton className="h-80 w-full rounded-lg lg:w-72" />

        {/* Time slot grid skeleton */}
        <div className="flex-1 space-y-3">
          <Skeleton className="h-5 w-32" />
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {Array.from({ length: 12 }).map((_, i) => (
              <Skeleton key={i} className="h-12 rounded-md" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
