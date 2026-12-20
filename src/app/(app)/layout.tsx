import type { ReactNode } from "react";
import { AppShell } from "@/components/AppShell";
import { requireSession } from "@/lib/auth/session";

// Shared shell for every private page. The middleware already blocks anonymous
// visitors; `requireSession` is a second, server-side check.
export default async function AppLayout({ children }: { children: ReactNode }) {
  const session = await requireSession();
  return <AppShell userName={session.name}>{children}</AppShell>;
}
