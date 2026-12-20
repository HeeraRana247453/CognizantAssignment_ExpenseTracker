import { Skeleton } from "@/components/Skeleton";

export default function ExpensesLoading() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading expenses">
      <Skeleton className="h-8 w-40" />
      <Skeleton className="h-56" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Skeleton key={i} className="h-14" />
      ))}
    </div>
  );
}
