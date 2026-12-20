import { get, type FieldErrors } from "react-hook-form";

/** Reads the error message for a (possibly nested, e.g. `tags.0.value`) field path. */
export function fieldError(errors: FieldErrors, name: string): string | undefined {
  const entry = get(errors, name) as { message?: unknown } | undefined;
  return typeof entry?.message === "string" ? entry.message : undefined;
}
