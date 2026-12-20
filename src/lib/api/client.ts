import type { ApiFailure, ApiSuccess, FieldErrors } from "@/types";

export type ClientResult<T> = { ok: true; data: T } | { ok: false; error: string; fieldErrors: FieldErrors };

/** Browser-side fetch wrapper that always resolves to a typed result (never throws). */
export async function apiRequest<T>(url: string, method: "GET" | "POST" | "PUT" | "DELETE", body?: unknown): Promise<ClientResult<T>> {
  try {
    const res = await fetch(url, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const json = (await res.json()) as ApiSuccess<T> | ApiFailure;
    if (!res.ok || "error" in json) {
      const failure = json as ApiFailure;
      return { ok: false, error: failure.error ?? "Something went wrong.", fieldErrors: failure.fieldErrors ?? {} };
    }
    return { ok: true, data: json.data };
  } catch {
    return { ok: false, error: "Network error. Check your connection and try again.", fieldErrors: {} };
  }
}
