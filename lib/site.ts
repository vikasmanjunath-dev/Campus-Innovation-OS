/**
 * Single place for institution-specific copy. Replace before launch:
 * campus name, department, pilot label, logo (components/brand/logo.tsx), domain.
 */
export const SITE = {
  name: "Campus Innovation OS",
  campusName: "Apex Institute of Technology",
  department: "Department of Computer Science",
  pilotLabel: "Phase 1 pilot · CSE Dept",
  emailPlaceholder: "name@apex-tech.edu",
} as const;

export const isDemoMode = (() => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  // NEXT_PUBLIC_DEMO_MODE=false connects to a local Supabase; "true" forces demo mode.
  const forced = process.env.NEXT_PUBLIC_DEMO_MODE;
  if (forced === "true") return true;
  if (forced === "false" && url) return false;
  return !url || /127\.0\.0\.1|localhost|your-project|placeholder/i.test(url);
})();

/** Canonical origin for metadata, sitemap and JSON-LD. Set NEXT_PUBLIC_APP_URL in production. */
export const SITE_URL = (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");
