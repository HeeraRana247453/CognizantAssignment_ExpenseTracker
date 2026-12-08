/** Only allow same-site relative paths, to prevent open-redirect attacks via `?next=`. */
export function safeRedirectPath(next: string | undefined, fallback = "/dashboard"): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.includes("\\")) return fallback;
  return next;
}
