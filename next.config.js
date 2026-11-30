// Report-only by default: violations are logged, nothing is blocked. Set CSP_ENFORCE=true (build and
// run time) to enforce the whole policy after reviewing real traffic (docs/rfc/0002).
const supabaseOrigin = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).origin;
  } catch {
    return "";
  }
})();
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'${process.env.NODE_ENV === "production" ? "" : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self' blob: data: https://*.supabase.co wss://*.supabase.co ${supabaseOrigin}`.trim(),
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "report-uri /api/csp-report",
].join("; ");

const cspHeaders =
  process.env.CSP_ENFORCE === "true"
    ? [{ key: "Content-Security-Policy", value: contentSecurityPolicy }]
    : [
        { key: "Content-Security-Policy-Report-Only", value: contentSecurityPolicy },
        // Enforced already: directives that cannot break the app's own scripts or styles.
        { key: "Content-Security-Policy", value: "object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'" },
      ];

/** @type {import('next').NextConfig} */
const securityHeaders = [
  ...cspHeaders,
  {
    key: "X-DNS-Prefetch-Control",
    value: "on",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  {
    key: "X-XSS-Protection",
    value: "1; mode=block",
  },
  {
    key: "X-Frame-Options",
    value: "DENY",
  },
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // The app uses no next/image. Turning the optimizer off removes the /_next/image endpoint, which has
  // known remote-code-execution advisories in the installed Next.js 14.
  images: { unoptimized: true },
  // The cinematic 3D landing (built from ./landing into public/landing) is the front page.
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/", destination: "/landing/index.html" },
        { source: "/for/:a(student|teacher|recruiter)", destination: "/landing/for/:a/index.html" },
      ],
    };
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
};

module.exports = nextConfig;
