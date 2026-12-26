import type { Metadata } from "next";

export const metadata: Metadata = { title: "Review history" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
