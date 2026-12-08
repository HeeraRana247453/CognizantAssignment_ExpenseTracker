import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";
import { safeRedirectPath } from "@/lib/auth/redirect";

export const metadata: Metadata = { title: "Log in", description: "Log in to manage your expenses." };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <>
      <h1 className="mb-4 text-xl font-semibold">Log in to your account</h1>
      <AuthForm mode="login" redirectTo={safeRedirectPath(next)} />
    </>
  );
}
