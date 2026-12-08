"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { apiRequest } from "@/lib/api/client";
import { Button } from "@/components/ui/Button";

export function DeleteExpenseButton({ id, title }: { id: string; title: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function onDelete() {
    if (!window.confirm(`Delete "${title}"? This can't be undone.`)) return;
    setPending(true);
    setError("");
    const result = await apiRequest(`/api/expenses/${id}`, "DELETE");
    if (!result.ok) {
      setError(result.error);
      setPending(false);
      return;
    }
    router.push("/expenses");
    router.refresh();
  }

  return (
    <div>
      <Button variant="danger" onClick={onDelete} disabled={pending}>
        {pending ? "Deleting…" : "Delete"}
      </Button>
      {error ? (
        <p role="alert" className="mt-2 text-sm text-rose-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}
