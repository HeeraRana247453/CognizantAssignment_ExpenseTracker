"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FormProvider, useFieldArray, useForm, useWatch, type DefaultValues, type Path } from "react-hook-form";
import { toast } from "sonner";
import { BudgetHint } from "@/components/BudgetHint";
import { SelectField } from "@/components/form/SelectField";
import { TextAreaField } from "@/components/form/TextAreaField";
import { TextField } from "@/components/form/TextField";
import { Button, IconButton, LinkButton } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { FormAlert, inputClass } from "@/components/ui/Field";
import { apiRequest } from "@/lib/api/client";
import { CATEGORIES, PAYMENT_METHODS } from "@/lib/constants";
import { todayISO } from "@/lib/date";
import { useUnsavedChanges } from "@/lib/hooks/useUnsavedChanges";
import { expenseFormSchema, MAX_EXPENSE_TAGS, type ExpenseFormValues } from "@/lib/validators";
import type { Expense } from "@/types";

const categoryOptions = CATEGORIES.map((c) => ({ value: c, label: c }));
const paymentOptions = PAYMENT_METHODS.map((m) => ({ value: m, label: m }));

/**
 * Add / edit form: React Hook Form + zod, reusable field components, dynamic tag inputs
 * (`useFieldArray`), a live budget preview and an unsaved-changes guard.
 */
export function ExpenseForm({ expense }: { expense?: Expense }) {
  const router = useRouter();
  const isEdit = Boolean(expense);
  const [formError, setFormError] = useState("");

  const defaultValues: DefaultValues<ExpenseFormValues> = expense
    ? {
        title: expense.title,
        amount: expense.amount,
        category: expense.category,
        date: expense.date,
        description: expense.description,
        paymentMethod: expense.paymentMethod,
        tags: expense.tags.map((value) => ({ value })),
      }
    : { title: "", description: "", date: todayISO(), category: undefined, paymentMethod: undefined, tags: [] };

  const form = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseFormSchema),
    defaultValues,
    mode: "onTouched", // validate on blur first, then live while fixing
  });
  const { control, register, handleSubmit, setError, reset, formState } = form;
  const { fields, append, remove } = useFieldArray({ control, name: "tags" });
  const [date, category, amount] = useWatch({ control, name: ["date", "category", "amount"] });

  const { pendingHref, confirmLeave, cancelLeave } = useUnsavedChanges(formState.isDirty);

  const onSubmit = handleSubmit(async (values) => {
    setFormError("");
    const payload = { ...values, tags: values.tags.map((t) => t.value) };
    const result = expense
      ? await apiRequest<Expense>(`/api/expenses/${expense.id}`, "PUT", payload)
      : await apiRequest<Expense>("/api/expenses", "POST", payload);

    if (!result.ok) {
      setFormError(result.error);
      toast.error(result.error);
      for (const [field, messages] of Object.entries(result.fieldErrors)) {
        const message = messages?.[0];
        if (message) setError(field as Path<ExpenseFormValues>, { message });
      }
      return;
    }
    toast.success(isEdit ? "Expense updated" : "Expense added");
    reset(values); // marks the form as clean so the unsaved-changes guard stays quiet
    router.push(`/expenses/${result.data.id}`);
    router.refresh();
  });

  return (
    <FormProvider {...form}>
      <form onSubmit={onSubmit} noValidate className="space-y-5 rounded-lg border border-line bg-surface p-5">
        {formError ? <FormAlert message={formError} /> : null}

        <TextField name="title" label="Title" maxLength={100} />

        <div className="grid gap-5 sm:grid-cols-2">
          <TextField name="amount" label="Amount" type="number" step="0.01" min="0" inputMode="decimal" />
          <TextField name="date" label="Date" type="date" />
          <SelectField name="category" label="Category" options={categoryOptions} placeholder="Choose a category" />
          <SelectField name="paymentMethod" label="Payment method" options={paymentOptions} placeholder="Choose a payment method" />
        </div>

        <BudgetHint
          month={(date ?? "").slice(0, 7)}
          category={category ?? ""}
          amount={amount}
          original={expense ? { month: expense.date.slice(0, 7), category: expense.category, amount: expense.amount } : undefined}
        />

        <TextAreaField
          name="description"
          label={category === "Others" ? "Description (required for Others)" : "Description (optional)"}
          maxLength={500}
        />

        {/* Dynamic fields: users can add / remove tag inputs. */}
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">Tags (optional)</legend>
          {fields.map((field, index) => {
            const message = formState.errors.tags?.[index]?.value?.message;
            return (
              <div key={field.id}>
                <div className="flex items-center gap-2">
                  <input
                    aria-label={`Tag ${index + 1}`}
                    className={inputClass}
                    placeholder="e.g. work-trip"
                    maxLength={20}
                    aria-invalid={message ? true : undefined}
                    {...register(`tags.${index}.value` as const)}
                  />
                  <IconButton aria-label={`Remove tag ${index + 1}`} onClick={() => remove(index)}>
                    <X className="size-4" aria-hidden />
                  </IconButton>
                </div>
                {message ? (
                  <p role="alert" className="mt-1 text-sm text-rose-700 dark:text-rose-300">
                    {message}
                  </p>
                ) : null}
              </div>
            );
          })}
          {formState.errors.tags?.message ? (
            <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">
              {formState.errors.tags.message}
            </p>
          ) : null}
          <Button variant="secondary" onClick={() => append({ value: "" })} disabled={fields.length >= MAX_EXPENSE_TAGS}>
            <Plus className="size-4" aria-hidden /> Add tag
          </Button>
        </fieldset>

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={formState.isSubmitting}>
            {formState.isSubmitting ? "Saving…" : isEdit ? "Save changes" : "Add expense"}
          </Button>
          <LinkButton href={expense ? `/expenses/${expense.id}` : "/expenses"} variant="secondary">
            Cancel
          </LinkButton>
          {formState.isDirty ? <span className="text-xs text-muted">You have unsaved changes</span> : null}
        </div>
      </form>

      <ConfirmDialog
        open={pendingHref !== null}
        title="Discard unsaved changes?"
        description="You have edits that haven't been saved. If you leave this page they will be lost."
        confirmLabel="Discard and leave"
        destructive
        onConfirm={confirmLeave}
        onCancel={cancelLeave}
      />
    </FormProvider>
  );
}
