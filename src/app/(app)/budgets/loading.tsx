import { Skeleton } from "@/components/Skeleton";

export default function BudgetsLoading() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading budgets">
      <Skeleton className="h-8 w-40" />
      <div className="grid gap-4 md:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-36" />
        ))}
      </div>
    </div>
  );
}
