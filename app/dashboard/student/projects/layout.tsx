import type { Metadata } from "next";

export const metadata: Metadata = { title: { default: "My projects", template: "%s · Campus Innovation OS" } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
