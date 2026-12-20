"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";
import { TextField } from "@/components/form/TextField";
import { Button } from "@/components/ui/Button";
import { FormAlert } from "@/components/ui/Field";
import { apiRequest } from "@/lib/api/client";
import { loginSchema, signupSchema } from "@/lib/validators";

interface AuthFormProps {
  mode: "login" | "signup";
  /** Where to go after success (already sanitised on the server). */
  redirectTo: string;
}

interface AuthValues {
  name: string;
  email: string;
  password: string;
}

// The login form has no name input, but sharing one value shape keeps the component simple
// (its default value "" is ignored by the login API).
const loginFormSchema = loginSchema.extend({ name: signupSchema.shape.name.or(z.literal("")) });

export function AuthForm({ mode, redirectTo }: AuthFormProps) {
  const router = useRouter();
  const isSignup = mode === "signup";
  const [formError, setFormError] = useState("");

  const form = useForm<AuthValues>({
    resolver: zodResolver(isSignup ? signupSchema : loginFormSchema),
    defaultValues: { name: "", email: "", password: "" },
    mode: "onTouched",
  });
  const { handleSubmit, setError, formState } = form;

  const onSubmit = handleSubmit(async (values) => {
    setFormError("");
    const result = await apiRequest(`/api/auth/${mode}`, "POST", values);
    if (!result.ok) {
      setFormError(result.error);
      for (const [field, messages] of Object.entries(result.fieldErrors)) {
        const message = messages?.[0];
        if (message && field in values) setError(field as keyof AuthValues, { message });
      }
      return;
    }
    toast.success(isSignup ? "Account created. Welcome!" : "Welcome back!");
    router.replace(redirectTo);
    router.refresh();
  });

  return (
    <FormProvider {...form}>
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        {formError ? <FormAlert message={formError} /> : null}
        {isSignup ? <TextField name="name" label="Full name" autoComplete="name" /> : null}
        <TextField name="email" label="Email" type="email" autoComplete="email" />
        <TextField name="password" label="Password" type="password" autoComplete={isSignup ? "new-password" : "current-password"} />
        <Button type="submit" disabled={formState.isSubmitting} className="w-full">
          {formState.isSubmitting ? "Please wait…" : isSignup ? "Create account" : "Log in"}
        </Button>
        <p className="text-center text-sm text-muted">
          {isSignup ? "Already have an account? " : "New here? "}
          <Link href={isSignup ? "/login" : "/signup"} className="font-medium text-brand underline">
            {isSignup ? "Log in" : "Create an account"}
          </Link>
        </p>
      </form>
    </FormProvider>
  );
}
