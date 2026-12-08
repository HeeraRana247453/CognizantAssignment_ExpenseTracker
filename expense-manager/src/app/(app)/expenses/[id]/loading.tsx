import { Skeleton } from "@/components/Skeleton";

export default function ExpenseDetailLoading() {
  return (
    <div className="mx-auto max-w-2xl space-y-6" role="status" aria-label="Loading expense">
      <Skeleton className="h-5 w-32" />
      <Skeleton className="h-64" />
    </div>
  );
}
