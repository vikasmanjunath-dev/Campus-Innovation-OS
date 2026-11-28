import Link from "next/link";
import { Wordmark } from "@/components/brand/logo";
import { SITE } from "@/lib/site";

const LINKS = [
  ["Sign in", "/login"],
  ["Create account", "/signup"],
  ["Architecture", "/architecture"],
  ["The dive", "/#gate-1"],
  ["Verification", "/#verification"],
  ["Privacy", "/#privacy"],
  ["Not proven yet", "/#not-proven"],
  ["FAQ", "/#faq"],
  ["Waitlist", "/#waitlist"],
] as const;

export function MarketingFooter() {
  return (
    <footer className="border-t border-hairline bg-canvas">
      <div className="mx-auto flex max-w-container flex-col gap-8 px-5 py-12 sm:px-8 md:flex-row md:items-start md:justify-between xl:px-0">
        <div className="space-y-3">
          <Wordmark compact />
          <p className="max-w-xs text-xs text-ink-2">
            Verified student innovation for {SITE.campusName}. Your ideas, your people, your impact.
          </p>
          <p className="inline-flex items-center gap-2 text-xs text-ink-2">
            <span aria-hidden className="h-2 w-2 rounded-full bg-warning" />
            Status: demo build, no production users yet
          </p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-12 gap-y-1 text-sm sm:grid-cols-3">
          {LINKS.map(([label, href]) => (
            <Link key={label} href={href} className="flex min-h-11 items-center text-ink-2 hover:text-ink">
              {label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="mx-auto max-w-container px-5 pb-10 text-xs text-ink-2 sm:px-8 xl:px-0">
        © {new Date().getFullYear()} {SITE.name}. Privacy: we collect only what sign-up needs and run no third-party trackers.
      </div>
    </footer>
  );
}
