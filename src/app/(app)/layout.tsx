import type { ReactNode } from "react";
import { Navbar } from "@/components/Navbar";
import { requireSession } from "@/lib/auth/session";

// Shared shell for every private page. The middleware already blocks anonymous
// visitors; `requireSession` is a second, server-side check.
export default async function AppLayout({ children }: { children: ReactNode }) {
  const session = await requireSession();
  return (
    <>
      <Navbar userName={session.name} />
      <main className="mx-auto max-w-5xl px-4 py-6 sm:py-8">{children}</main>
    </>
  );
}
