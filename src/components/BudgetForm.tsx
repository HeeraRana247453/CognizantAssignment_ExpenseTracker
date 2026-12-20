"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FormProvider, useForm, type Path } from "react-hook-form";
import { toast } from "sonner";
import { SelectField } from "@/components/form/SelectField";
import { TextField } from "@/components/form/TextField";
import { Button } from "@/components/ui/Button";
import { FormAlert } from "@/components/ui/Field";
import { apiRequest } from "@/lib/api/client";
import { CATEGORIES } from "@/lib/constants";
import { budgetFormSchema, type BudgetFormValues } from "@/lib/validators";
import type { Budget } from "@/types";

const options = [{ value: "", label: "Overall monthly budget (all categories)" }, ...CATEGORIES.map((c) => ({ value: c, label: c }))];

interface BudgetFormProps {
  /** Month pre-selected when creating (`YYYY-MM`). */
  month: string;
  budget?: Budget;
  onDone: () => void;
}

export function BudgetForm({ month, budget, onDone }: BudgetFormProps) {
  const router = useRouter();
  const [formError, setFormError] = useState("");

  const form = useForm<BudgetFormValues>({
    resolver: zodResolver(budgetFormSchema),
    defaultValues: budget
      ? { month: budget.month, category: budget.category ?? "", amount: budget.amount }
      : { month, category: "" },
    mode: "onTouched",
  });
  const { handleSubmit, setError, formState } = form;

  const onSubmit = handleSubmit(async (values) => {
    setFormError("");
    const payload = { ...values, category: values.category || null }; // "" means overall
    const result = budget
      ? await apiRequest<Budget>(`/api/budgets/${budget.id}`, "PUT", payload)
      : await apiRequest<Budget>("/api/budgets", "POST", payload);

    if (!result.ok) {
      setFormError(result.error);
      for (const [field, messages] of Object.entries(result.fieldErrors)) {
        const message = messages?.[0];
        if (message) setError(field as Path<BudgetFormValues>, { message });
      }
      return;
    }
    toast.success(budget ? "Budget updated" : "Budget created");
    onDone();
    router.refresh();
  });

  return (
    <FormProvider {...form}>
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        {formError ? <FormAlert message={formError} /> : null}
        <TextField name="month" label="Month" type="month" />
        <SelectField name="category" label="Applies to" options={options} />
        <TextField name="amount" label="Budget amount" type="number" step="0.01" min="0" inputMode="decimal" />
        <div className="flex justify-end gap-3 pt-1">
          <Button variant="secondary" onClick={onDone}>
            Cancel
          </Button>
          <Button type="submit" disabled={formState.isSubmitting}>
            {formState.isSubmitting ? "Saving…" : budget ? "Save changes" : "Create budget"}
          </Button>
        </div>
      </form>
    </FormProvider>
  );
}
