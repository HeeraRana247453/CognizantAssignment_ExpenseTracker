# Ledgerly: Beginner's Guide for React Developers

> **Phase 2 note:** this guide describes the Phase 1 foundation (still valid). In Phase 2 the top `Navbar` became the sidebar `AppShell`, `CategorySummary` was replaced by charts, and `/budgets`, `/reports` were added. See `PHASE2_GUIDE.md`.

This guide explains the whole project assuming you know **React** but are **new to Next.js**. Read it top to bottom once, then use it as a reference when you need to explain the project to someone.

---

## 1. What is this app?

An **Expense Management System**. A user can:

1. Sign up, log in and log out.
2. Add, view, edit and delete expenses (title, amount, category, date, description, payment method).
3. See a dashboard (total, this month, number of transactions, spending per category, recent expenses).
4. Search by title, filter by category and date range, and sort by date or amount.
5. Open one expense on its own page (`/expenses/<id>`).

Every user only sees **their own** expenses.

**Tech:** Next.js 15 (App Router) · TypeScript · Tailwind CSS · Route Handlers (the backend) · a JSON file as the database.

---

## 2. React vs Next.js: the mental model

| In React (Vite / CRA) | In Next.js |
| --- | --- |
| You install `react-router` and write `<Route path="/about" element={<About/>} />` | **Folders are routes.** `app/about/page.tsx` automatically becomes `/about` |
| Everything runs in the browser | Components run on the **server by default** and send ready-made HTML to the browser |
| You need a separate backend (Express) | You can write backend APIs **inside the same project** (`route.ts` files) |
| You fetch data in `useEffect` and show a spinner | A server component can simply `await` the data before rendering |
| You build a `<Spinner/>` and an error boundary by hand | Drop a `loading.tsx` / `error.tsx` file next to the page and it just works |
| `<a href>` or `<Link>` from react-router | `<Link>` from `next/link` (client-side navigation, prefetching) |
| `.env` variables with `import.meta.env` | `process.env.X` (server) and `NEXT_PUBLIC_X` (also visible in the browser) |

**The one idea to remember:** *Next.js = React + file-based routing + server rendering + a built-in backend.*

---

## 3. The most important Next.js concept: Server vs Client Components

In the App Router **every component is a Server Component unless you write `"use client"` at the top of the file.**

| | Server Component (default) | Client Component (`"use client"`) |
| --- | --- | --- |
| Runs where | On the server only | In the browser (it is also pre-rendered on the server once) |
| Can use `useState`, `useEffect`, `onClick` | No | Yes |
| Can read cookies, call the database, use secrets | Yes | No |
| JavaScript sent to the browser | None | Yes (adds to bundle size) |
| Can be `async` and `await` data | Yes | No |

**Rule of thumb used in this project:**
- Displaying data → **Server Component**.
- Anything interactive (forms, buttons that do something, typing in a search box) → **Client Component**.

Client components in this project (search for `"use client"`):
`AuthForm`, `ExpenseForm`, `ExpenseFilters`, `DeleteExpenseButton`, `LogoutButton`, `ErrorPanel`, and `error.tsx`.
Everything else is a Server Component.

---

## 4. Folder structure (the full map)

```
expense-manager/
├── package.json              dependencies and scripts (dev, build, start)
├── tsconfig.json             TypeScript settings (strict mode; "@/" means "src/")
├── next.config.ts            Next.js configuration
├── postcss.config.mjs        makes Tailwind work
├── .env.example              template for environment variables
├── .env.local                your real secrets (not committed to git)
├── data/db.json              the "database" (created automatically on first signup)
└── src/
    ├── middleware.ts         gatekeeper that protects private pages
    ├── types/index.ts        shared TypeScript interfaces (User, Expense, ...)
    ├── app/                  ROUTES live here (the App Router)
    │   ├── layout.tsx        root layout: <html>, <body>, default metadata
    │   ├── page.tsx          "/" -> redirects to /dashboard or /login
    │   ├── not-found.tsx     global custom 404 page
    │   ├── globals.css       Tailwind import + theme colors
    │   ├── (auth)/           route group: public pages (no URL segment)
    │   │   ├── layout.tsx        centered card layout
    │   │   ├── login/page.tsx    /login
    │   │   └── signup/page.tsx   /signup
    │   ├── (app)/            route group: private pages
    │   │   ├── layout.tsx        navbar + session check
    │   │   ├── error.tsx         error boundary for all private pages
    │   │   ├── dashboard/
    │   │   │   ├── page.tsx      /dashboard
    │   │   │   └── loading.tsx   skeleton while loading
    │   │   └── expenses/
    │   │       ├── page.tsx      /expenses (list + search/filter/sort)
    │   │       ├── loading.tsx
    │   │       ├── new/page.tsx  /expenses/new
    │   │       └── [id]/         DYNAMIC route
    │   │           ├── page.tsx      /expenses/abc123 (details)
    │   │           ├── loading.tsx
    │   │           ├── not-found.tsx expense doesn't exist
    │   │           └── edit/page.tsx /expenses/abc123/edit
    │   └── api/              BACKEND: Route Handlers
    │       ├── auth/signup/route.ts    POST /api/auth/signup
    │       ├── auth/login/route.ts     POST /api/auth/login
    │       ├── auth/logout/route.ts    POST /api/auth/logout
    │       ├── expenses/route.ts       GET (list) + POST (create)
    │       ├── expenses/[id]/route.ts  GET + PUT + DELETE one expense
    │       └── dashboard/route.ts      GET dashboard statistics
    ├── components/           reusable UI pieces (explained in section 7)
    └── lib/                  non-UI logic (explained in section 8)
        ├── constants.ts, env.ts, format.ts, validators.ts, server-api.ts
        ├── auth/   token.ts, session.ts, password.ts, redirect.ts
        ├── db/     store.ts, users.ts, expenses.ts
        ├── api/    responses.ts (server side), client.ts (browser side)
        └── expenses/ filters.ts
```

### Special file names (Next.js magic)

You never import these; Next.js finds them by name.

| File | What Next.js does with it |
| --- | --- |
| `page.tsx` | Makes the folder a **URL**. No `page.tsx` means no page. |
| `layout.tsx` | A wrapper around the page and everything below it. It **stays mounted** when you navigate between its pages (the navbar does not re-render). |
| `loading.tsx` | Shown automatically (with Suspense) while the page's data loads. |
| `error.tsx` | Shown automatically if the page throws. Must be a Client Component. Has a `reset()` to retry. |
| `not-found.tsx` | Shown when `notFound()` is called, or the URL doesn't exist. |
| `route.ts` | A **backend endpoint** instead of a page. Export functions named `GET`, `POST`, `PUT`, `DELETE`. |
| `middleware.ts` | Code that runs **before** a request reaches a page. |

### Folder naming tricks

- `(auth)` and `(app)`: parentheses make a **route group**. The folder name does *not* appear in the URL. We use groups to give public pages and private pages different layouts. `/login` is `app/(auth)/login/page.tsx`.
- `[id]`: square brackets make a **dynamic route**. Whatever is in the URL becomes `params.id`. `/expenses/42` gives `id = "42"`.

---

## 5. How a request flows through the app

### A. Visiting `/dashboard` (not logged in)

1. Browser requests `/dashboard`.
2. `middleware.ts` runs first. It reads the `session` cookie and verifies the JWT. No valid token, so it redirects to `/login?next=/dashboard`.
3. After login, the user is sent back to `/dashboard` (`next` is checked by `safeRedirectPath` so it can only be an internal path).

### B. Visiting `/dashboard` (logged in)

1. Middleware sees a valid cookie and lets the request through.
2. `app/(app)/layout.tsx` runs `requireSession()`. This is a second check on the server. It renders the `<Navbar>`.
3. `dashboard/page.tsx` (a Server Component) calls `fetchDashboard()`.
4. `fetchDashboard` makes an HTTP call to our own `/api/dashboard`, forwarding the cookie.
5. `api/dashboard/route.ts` reads the session, calls `getDashboardStats(userId)`, returns JSON.
6. The page renders HTML with the numbers. While waiting, `loading.tsx` shows skeletons. If anything throws, `error.tsx` appears.

### C. Adding an expense

1. User fills `ExpenseForm` (Client Component) and clicks **Add expense**.
2. The form validates with the **zod** schema (instant error messages, no server call needed).
3. It sends `POST /api/expenses` with JSON.
4. `api/expenses/route.ts` checks the session, **validates again** (never trust the browser), saves the expense with the user's id.
5. The form calls `router.push('/expenses/<newId>')` and `router.refresh()` so Server Components re-fetch fresh data.

### D. Searching and filtering

1. Typing in the search box (`ExpenseFilters`, Client Component) waits 350 ms, then updates the URL: `/expenses?q=gro&category=Food`.
2. A URL change makes the Server Component `expenses/page.tsx` re-run. It receives the query string as `searchParams`.
3. `parseFilters()` cleans the values (ignores invalid categories, bad dates, etc.).
4. `fetchExpenses(filters)` calls `GET /api/expenses?q=gro&category=Food` and the list is rendered.

**Why the URL?** Filtered pages can be bookmarked and shared, and they survive a refresh. In React you would keep this in `useState`; here the URL is the state.

### E. Logging out

`LogoutButton` calls `POST /api/auth/logout`, the server deletes the cookie, then the browser goes to `/login`.

---

## 6. Authentication explained simply

1. **Signup:** password is hashed with **bcrypt** (never stored as plain text). User saved to `data/db.json`.
2. **Login:** compare the typed password with the stored hash.
3. On success the server creates a **JWT** (a signed token containing the user id, name and email) using `AUTH_SECRET`.
4. The token is saved in a cookie that is `httpOnly` (JavaScript cannot read it, which protects against XSS theft) and `SameSite=Lax`.
5. Every later request carries the cookie automatically. The server verifies the signature to know who the user is.

**Three layers of protection:**
- `middleware.ts` protects *pages* (redirect to login).
- `requireSession()` in the private layout is a server-side backup check.
- Each API route calls `getSession()` and returns **401** if there is no user.

**Ownership:** every database function takes `userId` first and filters by it. A user asking for someone else's expense gets **404**, as if it didn't exist.

---

## 7. Every component explained (`src/components/`)

### Server Components (just display things)

| Component | Purpose |
| --- | --- |
| `Navbar.tsx` | Top bar with logo, links (`next/link`), user name and the logout button. |
| `ExpenseList.tsx` | Renders a list of expenses; each row is a `<Link>` to `/expenses/<id>`. Used on both the dashboard and the expenses page. |
| `StatCard.tsx` | A small box with a label and a number (Total, This month, Transactions). |
| `CategorySummary.tsx` | Progress bars showing spending per category. |
| `CategoryBadge.tsx` | The coloured pill showing a category name. |
| `EmptyState.tsx` | Friendly message when there is nothing to show. |
| `Skeleton.tsx` | Grey pulsing box used by `loading.tsx` files. |

### Client Components (interactive)

| Component | Purpose |
| --- | --- |
| `AuthForm.tsx` | One form used for both login and signup (`mode` prop). Validates, calls the auth API, redirects on success. |
| `ExpenseForm.tsx` | One form for both **add** and **edit**. If an `expense` prop is passed it is edit mode (fields pre-filled, uses `PUT`); otherwise add mode (`POST`). |
| `ExpenseFilters.tsx` | Search box, category/date/sort controls. Writes to the URL using `useRouter`, `usePathname`, `useSearchParams`. |
| `DeleteExpenseButton.tsx` | Asks for confirmation, calls `DELETE`, then goes back to the list. |
| `LogoutButton.tsx` | Calls the logout API and redirects. |
| `ErrorPanel.tsx` | The error UI with a "Try again" button, used by `error.tsx`. |

### UI primitives (`components/ui/`)

| File | Purpose |
| --- | --- |
| `Button.tsx` | `Button` (real button), `LinkButton` (a `<Link>` that looks like a button), `buttonClass()` helper. Variants: primary, secondary, danger. |
| `Field.tsx` | `Field` = label + input slot + error message. `FormAlert` = red box for form-level errors. `inputClass` = shared input styling. |

---

## 8. Every file in `src/lib/` explained

| File | What it does |
| --- | --- |
| `constants.ts` | Lists of categories, payment methods, sort options, cookie name, category colours. Single source of truth. |
| `env.ts` | Reads server-only env variables (`DATA_FILE`). |
| `format.ts` | `formatCurrency`, `formatDate`, `todayISO` helpers (uses `NEXT_PUBLIC_CURRENCY/LOCALE`). |
| `validators.ts` | **zod** schemas for expense, signup, login. Used in the browser *and* the server. |
| `server-api.ts` | `fetchExpenses`, `fetchExpense`, `fetchDashboard`. Server Components use these to call our own API with the user's cookie. Handles 401 (go to login) and 404 (show not-found). |
| `auth/token.ts` | Create and verify the JWT (uses `jose`). Works in middleware too. |
| `auth/session.ts` | Set/delete the cookie, `getSession()`, `requireSession()`. |
| `auth/password.ts` | bcrypt hash and compare. |
| `auth/redirect.ts` | `safeRedirectPath`: prevents open-redirect attacks from `?next=`. |
| `db/store.ts` | Reads and writes the JSON file safely (one operation at a time, atomic save). |
| `db/users.ts` | `findUserByEmail`, `createUser`, ... |
| `db/expenses.ts` | `listExpenses` (filter + sort), `getExpense`, `createExpense`, `updateExpense`, `deleteExpense`, `getDashboardStats`. |
| `expenses/filters.ts` | `parseFilters` (sanitise URL params), `toQueryString`, `hasActiveFilters`. |
| `api/responses.ts` | Helpers for Route Handlers: `ok()`, `fail()`, `unauthorized()`, `validationFail()`, `readJson()`. |
| `api/client.ts` | `apiRequest()`: browser fetch wrapper that returns `{ ok, data }` or `{ ok: false, error, fieldErrors }` and never throws. |

**Why is the database in its own layer?** Only `db/*.ts` knows data is stored in a JSON file. In Phase 2 you can rewrite those two files for PostgreSQL or MongoDB and nothing else changes.

---

## 9. Route Handlers (the backend)

A **Route Handler** is a `route.ts` file exporting HTTP-method functions. It's like an Express route, but file-based.

| Endpoint | Method | What it does | Success | Errors |
| --- | --- | --- | --- | --- |
| `/api/auth/signup` | POST | Create account and log in | 201 | 422 invalid, 409 email taken |
| `/api/auth/login` | POST | Log in | 200 | 422, 401 wrong credentials |
| `/api/auth/logout` | POST | Delete cookie | 200 | |
| `/api/expenses` | GET | List my expenses (supports `q, category, from, to, sort`) | 200 | 401 |
| `/api/expenses` | POST | Create expense | 201 | 401, 422 |
| `/api/expenses/[id]` | GET | One expense | 200 | 401, 404 |
| `/api/expenses/[id]` | PUT | Update expense | 200 | 401, 404, 422 |
| `/api/expenses/[id]` | DELETE | Delete expense | 200 | 401, 404 |
| `/api/dashboard` | GET | Totals, per-category summary, recent 5 | 200 | 401 |

Typical handler shape:

```ts
export async function POST(request: Request) {
  const session = await getSession();               // who is calling?
  if (!session) return unauthorized();              // 401
  const parsed = expenseSchema.safeParse(await readJson(request));
  if (!parsed.success) return validationFail(parsed.error);   // 422
  return ok(await createExpense(session.sub, parsed.data), 201);
}
```

---

## 10. Checklist: where each required Next.js concept lives

| Concept | Where to point |
| --- | --- |
| App Router / file-based routing | the `src/app` folder |
| Layouts | `app/layout.tsx`, `(auth)/layout.tsx`, `(app)/layout.tsx` |
| Server Components | every `page.tsx`, `Navbar`, `ExpenseList` |
| Client Components | `ExpenseForm`, `ExpenseFilters`, `AuthForm` |
| Dynamic routes | `expenses/[id]` |
| Route Handlers | `app/api/**/route.ts` |
| Data fetching | `lib/server-api.ts` (async server components) |
| `searchParams` | `expenses/page.tsx` |
| Loading | `loading.tsx` files |
| Error handling | `(app)/error.tsx`, `ErrorPanel` |
| Not found | `app/not-found.tsx`, `expenses/[id]/not-found.tsx` and `notFound()` in `server-api.ts` |
| Authentication | `middleware.ts`, `lib/auth/*`, `api/auth/*` |
| TypeScript | `types/index.ts`, strict mode, no `any` |
| `next/link` | `Navbar`, `ExpenseList`, `Button.tsx` |
| Metadata | `export const metadata` in pages, `generateMetadata` in `[id]/page.tsx` |
| Environment variables | `.env.example`, `process.env.*` |

---

## 11. Next.js keywords you'll hear

- **App Router:** the newer routing system based on the `app/` folder (the older one is `pages/`).
- **SSR (Server-Side Rendering):** HTML is built on the server per request. All our private pages are SSR because they depend on the logged-in user.
- **Hydration:** after the HTML arrives, React "wakes up" the client components in the browser so buttons and forms work.
- **Streaming/Suspense:** the server sends the page shell first (`loading.tsx`) and fills in the data when ready.
- **Middleware:** a function that runs before a request is handled (we use it for auth redirects).
- **Route group `(name)`:** folder for organising/layouts only, not part of the URL.
- **`router.refresh()`:** re-runs Server Components for the current page without a full reload. We call it after create/update/delete.
- **`cache: "no-store"`:** tells `fetch` never to cache. Needed because data is private and changes often.

---

## 12. Running the project

```bash
npm install
cp .env.example .env.local     # set AUTH_SECRET (e.g. openssl rand -base64 32)
npm run dev                    # open http://localhost:3000
```

Other commands: `npm run build`, `npm start`, `npm run typecheck`.

---

## 13. How to explain this project in 2 minutes

> "It's an expense tracker built with Next.js App Router and TypeScript. **Folders inside `app/` are routes**: `expenses/[id]` is a dynamic route for one expense. Pages are **Server Components**, so they fetch data on the server and send ready HTML. Only interactive things, like forms, the filter bar and the delete button, are **Client Components**.
>
> The backend lives in the same project as **Route Handlers** under `app/api`: signup/login/logout, expense CRUD and a dashboard endpoint. Login stores a **JWT in an httpOnly cookie**; **middleware** redirects anonymous users from private pages, and each API checks the session and only returns that user's data.
>
> Search and filters are stored in the **URL (`searchParams`)**, so the server page re-renders with the right data and links are shareable. Each page has **`loading.tsx`**, an **`error.tsx`** boundary and a **`not-found.tsx`**. The data layer is isolated in `lib/db`, so in Phase 2 we can swap the JSON file for PostgreSQL without touching the UI."

---

## 14. Likely questions (and answers)

**Why not just use `useEffect` + `fetch`?** Server Components fetch before sending HTML: no spinner flash, no extra client JS, and secrets/cookies stay on the server.

**Why are the pages calling their own API instead of the database directly?** To make the Route Handlers the single backend contract (a future mobile app can use the same endpoints), and to demonstrate Route Handlers plus server data fetching. In many real apps you'd call the data layer directly from the Server Component; both are valid.

**Why validate twice (browser and server)?** Browser validation is for fast feedback; server validation is for security, because anyone can call the API without using your form.

**Why `router.refresh()` after saving?** Server Component output is not live. Refreshing re-runs them so the list/dashboard show the new data.

**Why is the missing-expense page status 200, not 404?** Because `loading.tsx` streams the page, the status code is sent before the data check finishes. The custom not-found UI still shows. It is a known Next.js streaming trade-off.

**Can I use `useState` in a page?** Not in a Server Component. Move that part into a small Client Component (`"use client"`) and import it into the page.

**What is `@/`?** An alias for `src/`, so `@/lib/format` means `src/lib/format.ts`.

**Why is `data/db.json` not in git?** It holds user data; it's in `.gitignore`.

---

## 15. Suggested learning order (to understand the code quickly)

1. `src/app/layout.tsx` and `page.tsx`
2. `src/middleware.ts`
3. `src/app/(auth)/login/page.tsx` then `components/AuthForm.tsx` then `app/api/auth/login/route.ts`
4. `src/app/(app)/layout.tsx` and `components/Navbar.tsx`
5. `src/app/(app)/expenses/page.tsx` then `lib/server-api.ts` then `app/api/expenses/route.ts` then `lib/db/expenses.ts`
6. `components/ExpenseFilters.tsx` (how the URL drives the page)
7. `components/ExpenseForm.tsx` and `app/(app)/expenses/[id]/page.tsx`
8. `loading.tsx`, `error.tsx`, `not-found.tsx`
