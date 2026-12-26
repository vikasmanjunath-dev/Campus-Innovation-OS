import type { Metadata } from "next";

export const metadata: Metadata = { title: { default: "Department overview", template: "%s · Campus Innovation OS" } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
