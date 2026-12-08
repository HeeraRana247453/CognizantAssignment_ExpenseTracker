import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";

export const metadata: Metadata = { title: "Sign up", description: "Create an account to start tracking expenses." };

export default function SignupPage() {
  return (
    <>
      <h1 className="mb-4 text-xl font-semibold">Create your account</h1>
      <AuthForm mode="signup" redirectTo="/dashboard" />
    </>
  );
}
