import type { Metadata } from "next";
import Link from "next/link";
import { CategoryBadge } from "@/components/CategoryBadge";
import { DeleteExpenseButton } from "@/components/DeleteExpenseButton";
import { LinkButton } from "@/components/ui/Button";
import { formatCurrency, formatDate } from "@/lib/format";
import { fetchExpense } from "@/lib/server-api";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const expense = await fetchExpense((await params).id); // de-duplicated with the page's call
  return { title: expense.title, description: `${expense.category} expense of ${formatCurrency(expense.amount)}` };
}

export default async function ExpenseDetailPage({ params }: Props) {
  const expense = await fetchExpense((await params).id);

  const rows: [string, React.ReactNode][] = [
    ["Category", <CategoryBadge key="c" category={expense.category} />],
    ["Date", formatDate(expense.date)],
    ["Payment method", expense.paymentMethod],
    ["Description", expense.description || <span className="text-muted">No description</span>],
    [
      "Tags",
      expense.tags.length ? (
        <ul key="t" className="flex flex-wrap gap-2">
          {expense.tags.map((t) => (
            <li key={t} className="rounded-full bg-subtle px-2.5 py-0.5 text-xs font-medium">
              #{t}
            </li>
          ))}
        </ul>
      ) : (
        <span className="text-muted">No tags</span>
      ),
    ],
    ["Added", formatDate(expense.createdAt.slice(0, 10))],
  ];

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link href="/expenses" className="text-sm font-medium text-brand underline">
        Back to expenses
      </Link>
      <div className="rounded-lg border border-line bg-surface p-5">
        <h1 className="text-2xl font-semibold break-words">{expense.title}</h1>
        <p className="mt-1 text-3xl font-semibold tabular-nums text-brand">{formatCurrency(expense.amount)}</p>
        <dl className="mt-6 divide-y divide-line">
          {rows.map(([label, value]) => (
            <div key={label} className="grid gap-1 py-3 sm:grid-cols-3">
              <dt className="text-sm text-muted">{label}</dt>
              <dd className="sm:col-span-2">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="flex flex-wrap items-start gap-3">
        <LinkButton href={`/expenses/${expense.id}/edit`} variant="secondary">
          Edit
        </LinkButton>
        <DeleteExpenseButton id={expense.id} title={expense.title} />
      </div>
    </div>
  );
}
