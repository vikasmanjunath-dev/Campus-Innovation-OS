/**
 * Only same-origin, in-app paths are allowed as post-auth redirects.
 * Blocks open redirects such as "//evil.com", "/\\evil.com" and "https://evil.com".
 */
export function safeRedirectPath(value: string | null | undefined, fallback = "/dashboard/student"): string {
  if (!value) return fallback;
  let v = value.trim();
  try {
    v = decodeURIComponent(v);
  } catch {
    return fallback;
  }
  if (!v.startsWith("/") || v.startsWith("//") || v.includes("\\") || /[\u0000-\u001f]/.test(v)) return fallback;
  if (!v.startsWith("/dashboard") && v !== "/" && v !== "/reset-password") return fallback;
  return value.trim();
}
