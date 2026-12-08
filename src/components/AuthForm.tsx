"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { apiRequest } from "@/lib/api/client";
import { loginSchema, signupSchema } from "@/lib/validators";
import { Button } from "@/components/ui/Button";
import { Field, FormAlert, inputClass } from "@/components/ui/Field";
import type { FieldErrors } from "@/types";

interface AuthFormProps {
  mode: "login" | "signup";
  /** Where to go after success (already sanitised on the server). */
  redirectTo: string;
}

export function AuthForm({ mode, redirectTo }: AuthFormProps) {
  const router = useRouter();
  const isSignup = mode === "signup";
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    const form = new FormData(event.currentTarget);
    const values = {
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      password: String(form.get("password") ?? ""),
    };

    // Client-side validation with the same schema the server uses.
    const parsed = (isSignup ? signupSchema : loginSchema).safeParse(values);
    if (!parsed.success) {
      setErrors(parsed.error.flatten().fieldErrors);
      return;
    }
    setErrors({});
    setPending(true);

    const result = await apiRequest(`/api/auth/${mode}`, "POST", parsed.data);
    if (!result.ok) {
      setErrors(result.fieldErrors);
      setFormError(result.error);
      setPending(false);
      return;
    }
    router.replace(redirectTo);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {formError ? <FormAlert message={formError} /> : null}
      {isSignup ? (
        <Field label="Full name" htmlFor="name" error={errors.name?.[0]}>
          <input id="name" name="name" autoComplete="name" className={inputClass} />
        </Field>
      ) : null}
      <Field label="Email" htmlFor="email" error={errors.email?.[0]}>
        <input id="email" name="email" type="email" autoComplete="email" className={inputClass} />
      </Field>
      <Field label="Password" htmlFor="password" error={errors.password?.[0]}>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete={isSignup ? "new-password" : "current-password"}
          className={inputClass}
        />
      </Field>
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Please wait…" : isSignup ? "Create account" : "Log in"}
      </Button>
      <p className="text-center text-sm text-slate-600">
        {isSignup ? "Already have an account? " : "New here? "}
        <Link href={isSignup ? "/login" : "/signup"} className="font-medium text-brand underline">
          {isSignup ? "Log in" : "Create an account"}
        </Link>
      </p>
    </form>
  );
}
