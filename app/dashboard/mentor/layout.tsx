import type { Metadata } from "next";

export const metadata: Metadata = { title: { default: "Mentor dashboard", template: "%s · Campus Innovation OS" } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
