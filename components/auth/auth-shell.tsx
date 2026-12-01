import * as React from "react";
import Link from "next/link";
import { Wordmark } from "@/components/brand/logo";
import { StaticMesh } from "@/components/marketing/mesh";
import { SITE } from "@/lib/site";

/** Shared frame for sign in / sign up / verify: soft sunrise light behind a single centred card. */
export function AuthShell({ eyebrow, children, width = "md" }: { eyebrow: string; children: React.ReactNode; width?: "md" | "lg" }) {
  return (
    <div className="relative isolate flex min-h-svh flex-col items-center justify-center px-5 py-12 sm:px-8">
      <StaticMesh />
      <Link href="/" aria-label={`${SITE.name} home`} className="relative mb-2 rounded-lg">
        <Wordmark />
      </Link>
      <p className="relative mb-8 text-sm text-ink-2">{eyebrow}</p>
      <main id="main" tabIndex={-1} className={`relative w-full outline-none ${width === "lg" ? "max-w-lg" : "max-w-md"}`}>
        {children}
      </main>
    </div>
  );
}
