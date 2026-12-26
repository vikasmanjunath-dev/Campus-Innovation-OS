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
  const route = v.split(/[?#]/)[0]!;
  // Dot segments are resolved by the browser and could leave the dashboard.
  if (route.split("/").some((s) => s === "." || s === "..")) return fallback;
  if (route !== "/dashboard" && !route.startsWith("/dashboard/") && v !== "/" && v !== "/reset-password") return fallback;
  return value.trim();
}
