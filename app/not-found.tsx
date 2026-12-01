import { MarketingNav } from "@/components/marketing/marketing-nav";
import { MarketingFooter } from "@/components/marketing/footer";
import { ButtonLink } from "@/components/ui/button";

export const metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <>
      <MarketingNav />
      <main id="main" tabIndex={-1} className="mx-auto flex min-h-[60svh] max-w-xl flex-col items-center justify-center px-5 text-center outline-none">
        <p className="eyebrow text-link">Error 404</p>
        <h1 className="mt-4 text-balance font-display text-4xl font-bold tracking-tight text-ink">We could not find that page.</h1>
        <p className="mt-3 text-lg text-ink-2">It may have moved, or the link may be wrong. These pages exist:</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/">Go to the home page</ButtonLink>
          <ButtonLink href="/login" variant="secondary">Sign in</ButtonLink>
        </div>
      </main>
      <MarketingFooter />
    </>
  );
}
