"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { apiRequest } from "@/lib/api/client";
import { CATEGORIES, PAYMENT_METHODS } from "@/lib/constants";
import { todayISO } from "@/lib/format";
import { expenseSchema } from "@/lib/validators";
import { Button, LinkButton } from "@/components/ui/Button";
import { Field, FormAlert, inputClass } from "@/components/ui/Field";
import type { Expense, FieldErrors } from "@/types";

/** Client Component: controlled by user input, validates, then calls the Route Handlers. */
export function ExpenseForm({ expense }: { expense?: Expense }) {
  const router = useRouter();
  const isEdit = Boolean(expense);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    const form = new FormData(event.currentTarget);
    const rawAmount = String(form.get("amount") ?? "").trim();

    const parsed = expenseSchema.safeParse({
      title: form.get("title"),
      amount: rawAmount === "" ? Number.NaN : Number(rawAmount),
      category: form.get("category"),
      date: form.get("date"),
      description: form.get("description") ?? "",
      paymentMethod: form.get("paymentMethod"),
    });
    if (!parsed.success) {
      setErrors(parsed.error.flatten().fieldErrors);
      return;
    }
    setErrors({});
    setPending(true);

    const result = isEdit
      ? await apiRequest<Expense>(`/api/expenses/${expense?.id}`, "PUT", parsed.data)
      : await apiRequest<Expense>("/api/expenses", "POST", parsed.data);

    if (!result.ok) {
      setErrors(result.fieldErrors);
      setFormError(result.error);
      setPending(false);
      return;
    }
    router.push(`/expenses/${result.data.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5 rounded-lg border border-slate-200 bg-white p-5">
      {formError ? <FormAlert message={formError} /> : null}

      <Field label="Title" htmlFor="title" error={errors.title?.[0]}>
        <input id="title" name="title" defaultValue={expense?.title} maxLength={100} className={inputClass} />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Amount" htmlFor="amount" error={errors.amount?.[0]}>
          <input
            id="amount"
            name="amount"
            type="number"
            inputMode="decimal"
            step="0.01"
            min="0"
            defaultValue={expense?.amount}
            className={inputClass}
          />
        </Field>
        <Field label="Date" htmlFor="date" error={errors.date?.[0]}>
          <input id="date" name="date" type="date" defaultValue={expense?.date ?? todayISO()} className={inputClass} />
        </Field>
        <Field label="Category" htmlFor="category" error={errors.category?.[0]}>
          <select id="category" name="category" defaultValue={expense?.category ?? ""} className={inputClass}>
            <option value="" disabled>
              Choose a category
            </option>
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </Field>
        <Field label="Payment method" htmlFor="paymentMethod" error={errors.paymentMethod?.[0]}>
          <select id="paymentMethod" name="paymentMethod" defaultValue={expense?.paymentMethod ?? ""} className={inputClass}>
            <option value="" disabled>
              Choose a payment method
            </option>
            {PAYMENT_METHODS.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="Description (optional)" htmlFor="description" error={errors.description?.[0]}>
        <textarea
          id="description"
          name="description"
          rows={3}
          maxLength={500}
          defaultValue={expense?.description}
          className={inputClass}
        />
      </Field>

      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : isEdit ? "Save changes" : "Add expense"}
        </Button>
        <LinkButton href={expense ? `/expenses/${expense.id}` : "/expenses"} variant="secondary">
          Cancel
        </LinkButton>
      </div>
    </form>
  );
}
