"use client";

import { FileText, LayoutDashboard, Menu, PiggyBank, Receipt, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { LogoutButton } from "@/components/LogoutButton";
import { ThemeToggle } from "@/components/ThemeToggle";
import { IconButton } from "@/components/ui/Button";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/expenses", label: "Expenses", icon: Receipt },
  { href: "/budgets", label: "Budgets", icon: PiggyBank },
  { href: "/reports", label: "Reports", icon: FileText },
] as const;

/**
 * Responsive layout: fixed sidebar on desktop (md+), slide-in drawer with a top bar on mobile.
 * It is a Client Component because it owns the open/closed state; `children` are still
 * Server Components passed through as props.
 */
export function AppShell({ userName, children }: { userName: string; children: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]); // close the drawer after navigating

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="min-h-screen md:flex">
      <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-line bg-surface px-4 py-2.5 md:hidden print:hidden">
        <IconButton aria-label="Open menu" aria-expanded={open} aria-controls="sidebar" onClick={() => setOpen(true)}>
          <Menu className="size-5" aria-hidden />
        </IconButton>
        <span className="text-lg font-semibold text-brand">Ledgerly</span>
        <div className="ml-auto">
          <ThemeToggle />
        </div>
      </header>

      {open ? <div className="fixed inset-0 z-40 bg-black/50 md:hidden" onClick={() => setOpen(false)} aria-hidden /> : null}

      <aside
        id="sidebar"
        aria-label="Sidebar"
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-line bg-surface p-4 transition-[transform,visibility] md:sticky md:top-0 md:h-screen md:shrink-0 md:translate-x-0 md:visible print:hidden ${
          open ? "visible translate-x-0" : "invisible -translate-x-full"
        }`}
      >
        <div className="mb-6 flex items-center justify-between">
          <Link href="/dashboard" className="text-xl font-semibold text-brand">
            Ledgerly
          </Link>
          <IconButton aria-label="Close menu" onClick={() => setOpen(false)} className="md:hidden">
            <X className="size-5" aria-hidden />
          </IconButton>
        </div>

        <nav aria-label="Main" className="flex-1 space-y-1">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium ${
                  active ? "bg-brand text-on-brand" : "text-ink hover:bg-subtle"
                }`}
              >
                <Icon className="size-4" aria-hidden />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-3 border-t border-line pt-4">
          <p className="truncate text-sm text-muted" title={userName}>
            Signed in as <span className="font-medium text-ink">{userName}</span>
          </p>
          <div className="flex items-center gap-2">
            <LogoutButton />
            <span className="hidden md:inline-flex">
              <ThemeToggle />
            </span>
          </div>
        </div>
      </aside>

      <main className="min-w-0 flex-1 px-4 py-6 md:px-8 md:py-8 print:p-0">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
