import type { Metadata } from "next";
import { ExpenseForm } from "@/components/ExpenseForm";
import { fetchExpense } from "@/lib/server-api";

type Props = { params: Promise<{ id: string }> };

export const metadata: Metadata = { title: "Edit expense", description: "Update an existing expense." };

export default async function EditExpensePage({ params }: Props) {
  const expense = await fetchExpense((await params).id);
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold">Edit expense</h1>
      <ExpenseForm expense={expense} />
    </div>
  );
}
