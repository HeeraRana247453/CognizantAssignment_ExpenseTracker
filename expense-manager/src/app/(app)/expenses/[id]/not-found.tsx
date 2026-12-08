import { EmptyState } from "@/components/EmptyState";
import { LinkButton } from "@/components/ui/Button";

export default function ExpenseNotFound() {
  return (
    <div className="mx-auto max-w-2xl">
      <EmptyState title="Expense not found">
        <div className="space-y-3">
          <p>It may have been deleted, or it doesn't belong to your account.</p>
          <LinkButton href="/expenses">Back to expenses</LinkButton>
        </div>
      </EmptyState>
    </div>
  );
}
