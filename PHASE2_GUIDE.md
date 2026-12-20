# Phase 2 Guide: Advanced Frontend (for React developers new to Next.js)

Read `BEGINNER_GUIDE.md` first (routing, Server vs Client Components, auth). This guide only covers **what Phase 2 added** and **why it is built this way**.

> Setup is unchanged: `npm install`, `cp .env.example .env.local`, `npm run dev`. Existing `data/db.json` files from Phase 1 are migrated automatically (budgets and tags default to empty).

---

## 1. Requirement → where it lives

| Requirement | Main files |
| --- | --- |
| **Charts** (trend, category split, budget vs actual) | `components/charts/*`, `lib/analytics.ts#buildDashboard`, `app/api/dashboard/route.ts` |
| **Date filtering on dashboard** | `components/DashboardFilters.tsx` (links + a plain GET form), `lib/date.ts#parseRange` |
| **Budgets** (create / edit / delete, progress, 80% warning, remaining) | `app/(app)/budgets/page.tsx`, `components/BudgetManager.tsx`, `BudgetForm.tsx`, `BudgetAlerts.tsx`, `ui/ProgressBar.tsx`, `lib/db/budgets.ts`, `app/api/budgets/**` |
| **Debounced search, multi-category, date + amount range, pagination, URL sync** | `components/ExpenseFilters.tsx`, `lib/hooks/useDebouncedUrlParam.ts`, `lib/expenses/filters.ts`, `components/Pagination.tsx`, `lib/db/expenses.ts` |
| **React Hook Form + zod, reusable fields, dynamic fields, custom messages, unsaved warning** | `components/ExpenseForm.tsx`, `components/form/*`, `lib/validators.ts`, `lib/hooks/useUnsavedChanges.ts` |
| **Skeletons** | every `loading.tsx` + `components/Skeleton.tsx` |
| **Toasts** | `sonner` via `components/Providers.tsx` |
| **Confirmation modals** | `ui/Modal.tsx`, `ui/ConfirmDialog.tsx` |
| **Optimistic UI** | `ExpenseTable.tsx`, `BudgetManager.tsx` (`useOptimistic`) |
| **Dark / light theme** | `Providers.tsx`, `ThemeToggle.tsx`, CSS variables in `app/globals.css` |
| **Responsive sidebar** | `components/AppShell.tsx`, `app/(app)/layout.tsx` |
| **Reports: summary, CSV, PDF, print** | `app/(app)/reports/page.tsx`, `app/api/expenses/export`, `app/api/reports/pdf`, `lib/csv.ts`, `lib/pdf/monthly-report.ts`, `PrintButton.tsx` |

New routes: `/budgets`, `/reports`. New API: `/api/budgets`, `/api/budgets/[id]`, `/api/expenses/export`, `/api/reports/monthly`, `/api/reports/pdf`. `GET /api/expenses` is now paginated and `GET /api/dashboard` takes `from`/`to`.

---

## 2. Concepts explained

### 2.1 Pure calculation code (`lib/analytics.ts`)
All maths (budget percentage, status, trend, category split, monthly report) lives in plain functions with **no database or Next.js code**. The repositories load the user's rows and call them. Benefits: easy to test, reused by dashboard, budgets page and reports, and unchanged when the database changes.

**Budget rule:** `percentage = spent / budget`. `>= 80` is `warning`, `> 100` is `over`, else `ok`. A budget with `category: null` is the *overall* monthly budget; otherwise it applies to one category. Only one budget per user + month + category (duplicate returns `409`).

### 2.2 Charts with Recharts
Recharts needs the browser (it measures the DOM), so each chart is a **Client Component**. The *page* stays a Server Component: it fetches data and passes plain arrays as props. Colours use CSS variables (`var(--muted)`, `var(--line)`), so charts follow the theme automatically. Each chart has `role="img"` + an `aria-label` summary for screen readers. Recharts adds ~150 kB to `/dashboard` only.

### 2.3 URL as state (filters, pagination, dashboard range)
Same idea as Phase 1, extended:
- Filter controls write to `searchParams` with `router.replace`; the server page re-renders.
- Repeated params hold multiple categories: `?category=Food&category=Bills`.
- Every filter change **drops `page`**, so you don't land on an empty page 5.
- `parseFilters` sanitises everything (invalid values ignored, swapped dates/amounts fixed). A page number past the end snaps to the last page.
- **Debounce:** `useDebouncedUrlParam` keeps the typed text in local state and only writes to the URL 350 to 400 ms after the last keystroke. A `lastSent` ref stops our own URL update from overwriting what you typed meanwhile, while external changes (Clear filters) still sync into the input.
- `Pagination` is a **Server Component made of `<Link>`s**: works without JavaScript and keeps all filters.
- The dashboard date filter needs no client JS: presets are links, the custom range is a plain `<form method="get">`.

### 2.4 Forms: React Hook Form + zod
- `useForm({ resolver: zodResolver(schema) })`: zod validates; messages come from the schema (custom messages such as "Add a short note for 'Others' expenses").
- `FormProvider` + `useFormContext` let **reusable fields** (`TextField`, `SelectField`, `TextAreaField`) register themselves by `name`. No prop drilling; `ExpenseForm`, `BudgetForm` and `AuthForm` all reuse them.
- **Dynamic fields:** tags use `useFieldArray` (add/remove inputs, max 5). Another dynamic rule: choosing category **Others** makes the description required (`superRefine`) and changes its label. `BudgetHint` also reacts live to date, category and amount (`useWatch`).
- **Two schemas on purpose:** `expenseSchema` (API: `tags: string[]`) and `expenseFormSchema` (UI: tags as `{ value }[]` because `useFieldArray` needs objects). The submit handler converts between them.
- **Server errors back into fields:** if the API returns `fieldErrors`, `setError` shows them under the right input.
- **Unsaved changes:** `formState.isDirty` feeds `useUnsavedChanges`: `beforeunload` covers closing/refreshing the tab; a capture-phase click listener intercepts in-app links and opens a "Discard changes?" modal. After saving, `reset(values)` clears the dirty flag.

### 2.5 Optimistic UI (`useOptimistic`)
Deleting an expense or budget removes the row **immediately**, then calls the API inside `startTransition`:
```ts
startTransition(async () => {
  removeOptimistically(id);                  // UI updates now
  const res = await apiRequest(".../id", "DELETE");
  if (!res.ok) toast.error(...);             // failure: React rolls the row back automatically
  else router.refresh();                     // success: real data replaces the optimistic copy
});
```
The list data still comes from the Server Component; the client wrapper only layers a temporary state on top.

### 2.6 Modals and toasts
- `Modal` uses the native `<dialog>` element (`showModal()`): focus trapping, Escape-to-close and the backdrop come from the browser. Children mount only while open, so forms reset each time.
- `ConfirmDialog` = `Modal` + two buttons; used for delete and "discard changes".
- Toasts: call `toast.success()` / `toast.error()` from anywhere on the client. The `<Toaster>` lives once in `Providers`.

### 2.7 Dark / light theme
- `next-themes` toggles the `dark` class on `<html>` and remembers the choice (default = system). `suppressHydrationWarning` on `<html>` is needed because that class is set before React hydrates.
- Colours are **semantic tokens** (`bg-surface`, `text-muted`, `border-line`, `bg-brand`) backed by CSS variables in `globals.css`; the `.dark` block redefines them. Components never hard-code light-only colours, so no `dark:` prefix is needed on most classes.

### 2.8 Responsive sidebar (`AppShell`)
`(app)/layout.tsx` is a Server Component (checks the session) that renders `<AppShell>`, a **Client Component** holding the open/closed state. Server Components passed as `children` into a Client Component still render on the server: a key App Router pattern. Desktop: sticky sidebar. Mobile: top bar + slide-in drawer (closes on navigation or Escape). Active link comes from `usePathname()`.

### 2.9 Reports, CSV, PDF, print
- **Summary page** = Server Component calling `/api/reports/monthly`.
- **CSV:** a Route Handler returns a `Response` with `Content-Disposition: attachment`. Uses the same filters as the list but ignores pagination. It adds a UTF-8 BOM (Excel) and neutralises cells starting with `= + - @` (CSV-injection protection).
- **PDF:** generated **on the server** with `jspdf` + `jspdf-autotable` in a Node Route Handler (`serverExternalPackages: ["jspdf"]` in `next.config.ts`). Amounts print as `INR 1,250.50` because PDF base fonts cannot draw `₹`.
- **Print:** the `Print` button calls `window.print()`. Sidebar, buttons and the month picker use Tailwind's `print:hidden`, and an `@media print` block forces a light palette.

---

## 3. Data model changes

```ts
Expense { ...Phase 1, tags: string[] }
Budget  { id, userId, month: "YYYY-MM", category: Category | null, amount, createdAt, updatedAt }
```
`GET /api/expenses` now returns `{ items, total, totalAmount, page, pageSize, totalPages }`.

## 4. Walkthrough flows

1. **Add an expense with a budget set:** pick a date and category, and `BudgetHint` fetches that month's budgets and shows "₹X left after this expense (82% used)". It turns amber above 80% and red over budget.
2. **Dashboard range:** click "Last 3 months" (a link to `/dashboard?from=…&to=…`), the server recomputes totals, trend and category split. Budget vs actual uses the **last month in the range** (never a future month).
3. **Delete from list:** click the bin icon, confirm in the modal, the row disappears at once, a toast confirms.

## 5. 2-minute explanation

> "Phase 2 keeps the Phase 1 architecture and adds analytics and UX. All numbers come from pure functions in `lib/analytics.ts`, exposed through Route Handlers; pages are Server Components that fetch them. Only things needing the browser are Client Components: Recharts charts, React Hook Form forms, filters, modals, the sidebar state. Filters, pagination and the dashboard range live in the URL, so everything is shareable and server-rendered. Forms use React Hook Form with zod, reusable field components, a dynamic tags array, and an unsaved-changes guard. Deletes are optimistic with rollback and toasts. Theming uses CSS-variable tokens with `next-themes`. Reports can be exported as CSV, PDF (server-generated) or printed."

## 6. Likely questions

- **Why are charts Client Components if pages are Server Components?** Charts measure the DOM; the page passes serialisable data as props.
- **Why `router.refresh()` after optimistic updates?** It re-fetches Server Component data so the temporary client state is replaced by the truth.
- **Why two zod schemas for expenses?** The form shape (tags as objects) differs from the API shape; validation rules are shared building blocks.
- **Why is PDF built on the server?** Same data and filters as the API, no heavy PDF library in the browser bundle, and it is testable with `curl`.
- **Why not intercept the browser Back button?** The App Router gives no reliable hook for it; the guard covers tab close/refresh and in-app links.

## 7. Known limitations

- Verified with type-check, production build and API/server-render tests; **interactions (modals, charts, theme toggle) should be clicked through once in a browser**.
- "All time" starts at 2000-01-01; the trend chart shows at most the last 24 months.
- JSON-file store is still single-instance only (swap `lib/db/*` for PostgreSQL/MongoDB later).
- Budgets are per calendar month; no recurring/rollover budgets yet.
