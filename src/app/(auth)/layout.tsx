import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-10">
      <p className="mb-6 text-2xl font-semibold text-brand">Ledgerly</p>
      <div className="rounded-lg border border-slate-200 bg-white p-6">{children}</div>
    </main>
  );
}
