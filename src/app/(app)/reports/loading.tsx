import { Skeleton } from "@/components/Skeleton";

export default function ReportsLoading() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading report">
      <Skeleton className="h-8 w-40" />
      <Skeleton className="h-10 w-80" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
      <Skeleton className="h-64" />
    </div>
  );
}
