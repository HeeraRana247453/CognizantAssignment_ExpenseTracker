# Ledgerly – Expense Management System (Phase 1 + Phase 2)

Next.js 15 (App Router) · TypeScript (strict, no `any`) · Tailwind CSS 4 · Route Handlers · Recharts · React Hook Form + zod · next-themes · sonner · jsPDF · JSON-file store (swappable for PostgreSQL/MongoDB).

> **Docs:** `BEGINNER_GUIDE.md` (Next.js fundamentals, Phase 1) · `PHASE2_GUIDE.md` (everything added in Phase 2).

## Setup

```bash
npm install
cp .env.example .env.local     # then set AUTH_SECRET:  openssl rand -base64 32
npm run dev                    # http://localhost:3000
```

Production check: `npm run build && npm start`. Type check: `npm run typecheck`.

| Variable | Purpose |
| --- | --- |
| `AUTH_SECRET` | Signs the session JWT (required, ≥16 chars) |
| `DATA_FILE` | Path of the local JSON store (default `data/db.json`, git-ignored) |
| `NEXT_PUBLIC_CURRENCY`, `NEXT_PUBLIC_LOCALE` | How amounts are formatted (default `INR` / `en-IN`) |

## Features → where to find them

| Requirement | Implementation |
| --- | --- |
| Signup / Login / Logout | `app/(auth)/*`, `app/api/auth/*`, `components/AuthForm.tsx`, `LogoutButton.tsx` |
| Protected routes | `src/middleware.ts` (redirect to `/login?next=…`) + `requireSession()` in `app/(app)/layout.tsx` |
| Expense CRUD | `app/api/expenses/route.ts` (GET, POST), `app/api/expenses/[id]/route.ts` (GET, PUT, DELETE) |
| Pages | `/dashboard`, `/expenses`, `/expenses/new`, `/expenses/[id]`, `/expenses/[id]/edit` |
| Dashboard | `app/api/dashboard`, `lib/db/expenses.ts#getDashboardStats`, `app/(app)/dashboard/page.tsx` |
| Search / filter / sort | `searchParams` → `lib/expenses/filters.ts` → `GET /api/expenses?q=&category=&from=&to=&sort=` |
| Loading / error / not-found | `loading.tsx` (dashboard, expenses, `[id]`), `(app)/error.tsx`, `app/not-found.tsx`, `expenses/[id]/not-found.tsx` |
| Metadata | Root title template + per-page `metadata`; `generateMetadata` on `/expenses/[id]` |
| Env variables | `.env.example`, `src/lib/env.ts`, `lib/auth/token.ts`, `lib/format.ts` |

## Folder structure

```
src/
  app/
    (auth)/login, signup          public pages
    (app)/                        private shell (navbar + session check)
      dashboard/ expenses/ …      pages, loading, error, not-found
    api/                          Route Handlers (auth, expenses, dashboard)
  components/                     reusable UI (ui/ = primitives)
  lib/
    db/       store.ts, users.ts, expenses.ts   ← only place that knows about storage
    auth/     token.ts (JWT), session.ts (cookies), password.ts, redirect.ts
    api/      responses.ts (server), client.ts (browser)
    expenses/ filters.ts
    server-api.ts   fetches our Route Handlers from Server Components
    validators.ts   zod schemas shared by browser + server
  types/            shared interfaces
```

## Server vs Client Components

**Server Components (default; no JS shipped):** all pages, layouts, `Navbar`, `ExpenseList`, `StatCard`, `CategorySummary`, `CategoryBadge`, `EmptyState`. They fetch data on the server (`lib/server-api.ts`), read `params`/`searchParams`, and render HTML. This keeps the session cookie and data layer off the client and the bundle small.

**Client Components (`"use client"`) — only where the browser is needed:**
- `AuthForm`, `ExpenseForm`: controlled input, client-side validation, `fetch` to Route Handlers.
- `ExpenseFilters`: debounced search input and `useRouter`/`useSearchParams` to write filters to the URL.
- `DeleteExpenseButton`, `LogoutButton`: click handlers, pending state, `router.refresh()`.
- `error.tsx`/`ErrorPanel`: error boundaries must be client components.

**Pattern:** the URL is the source of truth for filters → changing it re-renders the Server Component page with fresh data. After a mutation, client code calls `router.refresh()` to re-run Server Components.

## Design decisions

- **Auth:** bcrypt-hashed passwords, JWT (HS256, 7 days) in an `httpOnly`, `SameSite=Lax` cookie (`Secure` in production). Login errors don't reveal whether an email exists. `?next=` redirects are restricted to same-site paths.
- **Ownership:** every repository function takes `userId` first; another user's expense returns `404` (not `403`) so IDs can't be probed.
- **Validation:** one zod schema per form, used in the browser for instant feedback and again in Route Handlers (never trust the client). Field errors are returned as `{ error, fieldErrors }` with status `422`.
- **Data fetching:** Server Components call the Route Handlers with `cache: "no-store"` (user-specific data), forwarding the cookie, so the API is the single backend contract for Phase 2+ (mobile app, integrations). `React.cache` de-duplicates the `generateMetadata` + page call.
- **Storage:** `lib/db/store.ts` is a serialised, atomically-written JSON file. To move to PostgreSQL/MongoDB, re-implement `lib/db/users.ts` and `lib/db/expenses.ts` with the same signatures; nothing else changes.
- **Money:** stored as numbers with 2-decimal validation. Fine for Phase 1; consider integer minor units (paise/cents) or `NUMERIC` when moving to a real DB.

## Known limitations (good Phase 2 candidates)

- JSON store isn't suitable for multi-instance or serverless deployment.
- No rate limiting on login, no email verification or password reset.
- Because `loading.tsx` streams the page, a missing expense shows the custom not-found UI with HTTP 200 (Next adds `noindex`); without `loading.tsx` it would be a true 404.

## Demo walkthrough

1. Sign up → you land on an empty dashboard.
2. Add a few expenses across categories and dates.
3. Dashboard shows totals, this-month total, category bars, recent five.
4. `/expenses`: search "gro", filter by category/date range, change sort. Watch the URL update; reload or share it.
5. Open an expense → edit → delete. Open `/expenses/nope` for the not-found page.
6. Log out, then visit `/dashboard` → redirected to login. Sign up as a second user: you can't see or open the first user's expenses.

---

# Phase 2 additions

| Area | What you get |
| --- | --- |
| Dashboard | Recharts: monthly trend (bars + budget line), category donut, budget-vs-actual bars; date presets + custom range via URL |
| Budgets (`/budgets`) | Overall monthly + per-category budgets, create/edit/delete, progress bars, warning at ≥80%, remaining / over-budget amount, live budget hint inside the expense form |
| Expenses | Debounced title search, multi-category chips, date range, amount range, sort, page size, pagination, all synced to `searchParams`; inline edit/delete with optimistic removal |
| Forms | React Hook Form + zod, reusable `TextField`/`SelectField`/`TextAreaField`, dynamic tags (`useFieldArray`), conditional rule for "Others", unsaved-changes guard |
| UI/UX | Skeletons for every page, toasts, confirmation modals, dark/light theme, responsive sidebar/drawer |
| Reports (`/reports`) | Monthly summary, CSV export (respects filters), server-generated PDF, print-friendly layout |

### New / changed API

| Endpoint | Notes |
| --- | --- |
| `GET /api/expenses` | `q, category (repeatable), from, to, minAmount, maxAmount, sort, page, pageSize` → `{ items, total, totalAmount, page, pageSize, totalPages }` |
| `GET /api/expenses/export` | Same filters, returns every match as CSV |
| `GET/POST /api/budgets`, `PUT/DELETE /api/budgets/[id]` | `GET ?month=YYYY-MM` includes `spent, remaining, percentage, status` |
| `GET /api/dashboard?from=&to=` | KPIs, monthly trend, category split, budget vs actual, recent |
| `GET /api/reports/monthly?month=`, `GET /api/reports/pdf?month=` | Report data and PDF download |

### Verification performed
`tsc --noEmit` (strict), `next build`, and an API/server-render test run covering validation, pagination edge cases, multi-filters, budget thresholds, CSV/PDF output, auth (401) and cross-user isolation (404). Interactive UI (modals, charts, theme toggle) should be clicked through once in a browser.
