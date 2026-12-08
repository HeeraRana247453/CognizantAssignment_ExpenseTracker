"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { apiRequest } from "@/lib/api/client";
import { Button } from "@/components/ui/Button";

export function LogoutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function logout() {
    setPending(true);
    await apiRequest("/api/auth/logout", "POST");
    router.replace("/login");
    router.refresh(); // drop cached private Server Component payloads
  }

  return (
    <Button variant="secondary" onClick={logout} disabled={pending}>
      {pending ? "Signing out…" : "Log out"}
    </Button>
  );
}
