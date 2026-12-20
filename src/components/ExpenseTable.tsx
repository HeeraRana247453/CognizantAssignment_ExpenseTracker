"use client";

import { Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useOptimistic, useState } from "react";
import { toast } from "sonner";
import { CategoryBadge } from "@/components/CategoryBadge";
import { IconButton } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { apiRequest } from "@/lib/api/client";
import { formatCurrency, formatDate } from "@/lib/format";
import type { Expense } from "@/types";

/**
 * Expense list with inline edit / delete.
 * Deleting is OPTIMISTIC: the row disappears immediately (`useOptimistic`); if the API call fails
 * React rolls the list back automatically and we show an error toast.
 */
export function ExpenseTable({ expenses }: { expenses: Expense[] }) {
  const router = useRouter();
  const [toDelete, setToDelete] = useState<Expense | null>(null);
  const [visible, removeOptimistically] = useOptimistic(expenses, (current, removedId: string) =>
    current.filter((e) => e.id !== removedId),
  );

  function confirmDelete() {
    const target = toDelete;
    if (!target) return;
    setToDelete(null);
    startTransition(async () => {
      removeOptimistically(target.id);
      const result = await apiRequest(`/api/expenses/${target.id}`, "DELETE");
      if (!result.ok) {
        toast.error(`Couldn't delete "${target.title}": ${result.error}`);
        return; // the optimistic change is reverted when this transition ends
      }
      toast.success(`Deleted "${target.title}"`);
      router.refresh();
    });
  }

  return (
    <>
      <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
        {visible.map((e) => (
          <li key={e.id} className="flex items-center gap-1 pr-2">
            <Link href={`/expenses/${e.id}`} className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3 hover:bg-subtle">
              <div className="min-w-0">
                <p className="truncate font-medium">{e.title}</p>
                <p className="mt-0.5 text-xs text-muted">
                  {formatDate(e.date)} · {e.paymentMethod}
                  {e.tags.length ? ` · ${e.tags.map((t) => `#${t}`).join(" ")}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <CategoryBadge category={e.category} />
                <span className="w-28 text-right font-semibold tabular-nums">{formatCurrency(e.amount)}</span>
              </div>
            </Link>
            <Link
              href={`/expenses/${e.id}/edit`}
              aria-label={`Edit ${e.title}`}
              className="inline-flex size-9 items-center justify-center rounded-md text-muted hover:bg-subtle hover:text-ink"
            >
              <Pencil className="size-4" aria-hidden />
            </Link>
            <IconButton aria-label={`Delete ${e.title}`} onClick={() => setToDelete(e)}>
              <Trash2 className="size-4" aria-hidden />
            </IconButton>
          </li>
        ))}
      </ul>

      <ConfirmDialog
        open={toDelete !== null}
        title="Delete this expense?"
        description={toDelete ? `"${toDelete.title}" (${formatCurrency(toDelete.amount)}) will be permanently removed.` : ""}
        confirmLabel="Delete"
        destructive
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
