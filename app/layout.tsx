import type { Metadata, Viewport } from "next";
import "./tokens.css";
import "./globals.css";
import { Providers } from "@/components/providers/providers";
import { themeInitScript } from "@/components/theme/theme-provider";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Campus Innovation OS — Your Ideas. Your People. Your Impact.",
    template: "%s · Campus Innovation OS",
  },
  description:
    "Turn student ideas into verified projects, visible achievements, and measurable institutional innovation.",
  applicationName: "Campus Innovation OS",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FBFBFD" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: the inline script sets the theme class before React hydrates.
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-svh bg-canvas font-sans text-ink antialiased">
        <a
          href="#main"
          className="sr-only-focusable fixed left-4 top-4 z-[300] rounded-full bg-inverse px-5 py-3 text-sm font-semibold text-on-inverse"
        >
          Skip to content
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
