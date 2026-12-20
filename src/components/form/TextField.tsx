"use client";

import { useFormContext } from "react-hook-form";
import { fieldError } from "@/components/form/fieldError";
import { Field, inputClass } from "@/components/ui/Field";

interface TextFieldProps {
  name: string;
  label: string;
  type?: "text" | "email" | "password" | "number" | "date" | "month";
  hint?: string;
  placeholder?: string;
  autoComplete?: string;
  maxLength?: number;
  step?: string;
  min?: string;
  inputMode?: "text" | "decimal" | "numeric";
}

/**
 * Reusable text-like input wired to React Hook Form through context.
 * Must be rendered inside <FormProvider>. Number inputs are registered with `valueAsNumber`.
 */
export function TextField({ name, label, type = "text", hint, ...rest }: TextFieldProps) {
  const { register, formState } = useFormContext();
  const error = fieldError(formState.errors, name);

  return (
    <Field label={label} htmlFor={name} error={error} hint={hint}>
      <input
        id={name}
        type={type}
        className={inputClass}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${name}-error` : undefined}
        {...rest}
        {...register(name, { valueAsNumber: type === "number" })}
      />
    </Field>
  );
}
