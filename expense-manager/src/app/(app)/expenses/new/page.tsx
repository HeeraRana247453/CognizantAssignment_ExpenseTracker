import type { Metadata } from "next";
import { ExpenseForm } from "@/components/ExpenseForm";

export const metadata: Metadata = { title: "Add expense", description: "Record a new expense." };

export default function NewExpensePage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold">Add expense</h1>
      <ExpenseForm />
    </div>
  );
}
