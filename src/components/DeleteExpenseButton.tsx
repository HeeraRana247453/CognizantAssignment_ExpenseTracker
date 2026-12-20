"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { apiRequest } from "@/lib/api/client";

/** Delete button for the detail page: confirmation modal, toast feedback, then back to the list. */
export function DeleteExpenseButton({ id, title }: { id: string; title: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  async function onDelete() {
    setPending(true);
    const result = await apiRequest(`/api/expenses/${id}`, "DELETE");
    if (!result.ok) {
      toast.error(result.error);
      setPending(false);
      return;
    }
    toast.success(`Deleted "${title}"`);
    router.push("/expenses");
    router.refresh();
  }

  return (
    <>
      <Button variant="danger" onClick={() => setOpen(true)}>
        Delete
      </Button>
      <ConfirmDialog
        open={open}
        title="Delete this expense?"
        description={`"${title}" will be permanently removed. This can't be undone.`}
        confirmLabel="Delete"
        destructive
        pending={pending}
        onConfirm={onDelete}
        onCancel={() => setOpen(false)}
      />
    </>
  );
}
