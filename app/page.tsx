import type { Metadata } from "next";
import "./landing.css";
import { MarketingNav } from "@/components/marketing/marketing-nav";
import { MarketingFooter } from "@/components/marketing/footer";
import { LandingRoot } from "@/components/landing/landing-root";
import { DiveShell } from "@/components/landing/dive";
import { Hero, AudienceCards } from "@/components/landing/hero";
import { GateSection } from "@/components/landing/gate-section";
import { StudentDemo } from "@/components/landing/student-demo";
import { BuildPanel } from "@/components/landing/build-panel";
import { TeacherDemo } from "@/components/landing/teacher-demo";
import { ShipPanel } from "@/components/landing/ship-panel";
import { RecruiterDemo } from "@/components/landing/recruiter-demo";
import { Verification, Privacy, Faq, NotProven } from "@/components/landing/static-sections";
import { WaitlistForm } from "@/components/landing/waitlist-form";
import { FAQ, WAITLIST } from "@/lib/landing-content";
import { AUDIENCE_META, DEFAULT_AUDIENCE, parseAudience } from "@/lib/scene/score";
import { SITE, SITE_URL } from "@/lib/site";

type Props = { searchParams: Promise<{ for?: string | string[] }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const a = parseAudience((await searchParams).for) ?? DEFAULT_AUDIENCE;
  const m = AUDIENCE_META[a];
  const title = `${SITE.name}: ${m.h1}`;
  const image = { url: `/og/${a}`, width: 1200, height: 630, alt: title };
  return {
    title: { absolute: title },
    description: m.sub,
    alternates: { canonical: "/" },
    openGraph: { title, description: m.sub, url: a === DEFAULT_AUDIENCE ? "/" : `/?for=${a}`, type: "website", siteName: SITE.name, images: [image] },
    twitter: { card: "summary_large_image", title, description: m.sub, images: [image.url] },
  };
}

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", name: SITE.name, url: SITE_URL, logo: `${SITE_URL}/icon.svg` },
    { "@type": "WebSite", name: SITE.name, url: SITE_URL },
    { "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ],
};

export default async function HomePage({ searchParams }: Props) {
  const initial = parseAudience((await searchParams).for) ?? DEFAULT_AUDIENCE;
  return (
    <LandingRoot initialAudience={initial}>
      <MarketingNav dark anchorBase="" />
      <main id="main" tabIndex={-1} className="outline-none">
        <DiveShell>
          <div id="intro">
            <Hero />
            <AudienceCards />
          </div>
          <GateSection n={1}><StudentDemo /></GateSection>
          <GateSection n={2}><BuildPanel /></GateSection>
          <GateSection n={3}><TeacherDemo /></GateSection>
          <GateSection n={4}><ShipPanel /></GateSection>
          <GateSection n={5}><RecruiterDemo /></GateSection>
        </DiveShell>
        <Verification />
        <Privacy />
        <Faq />
        <NotProven />
        <section id="waitlist" aria-labelledby="waitlist-title" className="scroll-mt-14 bg-fill py-[72px] lg:py-28">
          <div className="mx-auto max-w-[1120px] px-5 sm:px-8 xl:px-0">
            <h2 id="waitlist-title" className="font-display text-[clamp(30px,4.4vw,50px)] font-bold tracking-[-0.025em] text-ink">{WAITLIST.title}</h2>
            <p className="mb-8 mt-3 max-w-xl text-lg text-ink-2">{WAITLIST.lead}</p>
            <WaitlistForm />
          </div>
        </section>
      </main>
      <MarketingFooter />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </LandingRoot>
  );
}
