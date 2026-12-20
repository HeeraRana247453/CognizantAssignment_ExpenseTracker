"use client";

import { useFormContext } from "react-hook-form";
import { fieldError } from "@/components/form/fieldError";
import { Field, inputClass } from "@/components/ui/Field";

interface SelectFieldProps {
  name: string;
  label: string;
  options: readonly { value: string; label: string }[];
  /** Label of the empty first option (value ""). */
  placeholder?: string;
}

export function SelectField({ name, label, options, placeholder }: SelectFieldProps) {
  const { register, formState } = useFormContext();
  const error = fieldError(formState.errors, name);

  return (
    <Field label={label} htmlFor={name} error={error}>
      <select
        id={name}
        className={inputClass}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${name}-error` : undefined}
        {...register(name)}
      >
        {placeholder !== undefined ? <option value="">{placeholder}</option> : null}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  );
}
