"use client";

import { useFormContext } from "react-hook-form";
import { fieldError } from "@/components/form/fieldError";
import { Field, inputClass } from "@/components/ui/Field";

export function TextAreaField({ name, label, rows = 3, maxLength, hint }: { name: string; label: string; rows?: number; maxLength?: number; hint?: string }) {
  const { register, formState } = useFormContext();
  const error = fieldError(formState.errors, name);

  return (
    <Field label={label} htmlFor={name} error={error} hint={hint}>
      <textarea
        id={name}
        rows={rows}
        maxLength={maxLength}
        className={inputClass}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${name}-error` : undefined}
        {...register(name)}
      />
    </Field>
  );
}
