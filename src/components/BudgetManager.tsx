"use client";

import { AlertTriangle, Pencil, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { startTransition, useOptimistic, useState } from "react";
import { toast } from "sonner";
import { BudgetForm } from "@/components/BudgetForm";
import { Button, IconButton } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Modal } from "@/components/ui/Modal";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { EmptyState } from "@/components/EmptyState";
import { apiRequest } from "@/lib/api/client";
import { WARNING_THRESHOLD } from "@/lib/analytics";
import { monthLabel } from "@/lib/date";
import { formatCurrency } from "@/lib/format";
import type { BudgetWithUsage } from "@/types";

type Editing = BudgetWithUsage | "new" | null;

/** Budget cards with progress bars. Create/edit in a modal form; delete is optimistic. */
export function BudgetManager({ month, budgets }: { month: string; budgets: BudgetWithUsage[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<Editing>(null);
  const [toDelete, setToDelete] = useState<BudgetWithUsage | null>(null);
  const [visible, removeOptimistically] = useOptimistic(budgets, (current, id: string) => current.filter((b) => b.id !== id));

  function confirmDelete() {
    const target = toDelete;
    if (!target) return;
    setToDelete(null);
    startTransition(async () => {
      removeOptimistically(target.id);
      const result = await apiRequest(`/api/budgets/${target.id}`, "DELETE");
      if (!result.ok) {
        toast.error(`Couldn't delete budget: ${result.error}`);
        return;
      }
      toast.success("Budget deleted");
      router.refresh();
    });
  }

  return (
    <>
      <div className="flex justify-end">
        <Button onClick={() => setEditing("new")}>
          <Plus className="size-4" aria-hidden /> Add budget
        </Button>
      </div>

      {visible.length === 0 ? (
        <EmptyState title={`No budgets for ${monthLabel(month)}`}>
          <Button onClick={() => setEditing("new")}>Create your first budget</Button>
        </EmptyState>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {visible.map((b) => {
            const name = b.category ?? "Overall monthly budget";
            return (
              <li key={b.id} className="rounded-lg border border-line bg-surface p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-semibold">{name}</h2>
                    <p className="text-sm text-muted">
                      {formatCurrency(b.spent)} of {formatCurrency(b.amount)}
                    </p>
                  </div>
                  <div className="-mr-2 -mt-1 flex">
                    <IconButton aria-label={`Edit ${name}`} onClick={() => setEditing(b)}>
                      <Pencil className="size-4" aria-hidden />
                    </IconButton>
                    <IconButton aria-label={`Delete ${name}`} onClick={() => setToDelete(b)}>
                      <Trash2 className="size-4" aria-hidden />
                    </IconButton>
                  </div>
                </div>

                <div className="mt-4">
                  <ProgressBar percentage={b.percentage} status={b.status} label={`${name} utilisation`} />
                </div>
                <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2 text-sm">
                  <span className="tabular-nums text-muted">{b.percentage}% used</span>
                  <span className={`font-medium tabular-nums ${b.status === "over" ? "text-red-600 dark:text-red-400" : ""}`}>
                    {b.remaining >= 0 ? `${formatCurrency(b.remaining)} remaining` : `${formatCurrency(-b.remaining)} over budget`}
                  </span>
                </div>
                {b.status !== "ok" ? (
                  <p className="mt-3 flex items-start gap-1.5 text-sm text-amber-700 dark:text-amber-300" role="status">
                    <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
                    {b.status === "over" ? "You've exceeded this budget." : `Warning: more than ${WARNING_THRESHOLD}% of this budget is used.`}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={editing && editing !== "new" ? "Edit budget" : "New budget"}>
        <BudgetForm month={month} budget={editing && editing !== "new" ? editing : undefined} onDone={() => setEditing(null)} />
      </Modal>

      <ConfirmDialog
        open={toDelete !== null}
        title="Delete this budget?"
        description={toDelete ? `The ${toDelete.category ?? "overall"} budget of ${formatCurrency(toDelete.amount)} for ${monthLabel(toDelete.month)} will be removed. Your expenses are not affected.` : ""}
        confirmLabel="Delete"
        destructive
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
