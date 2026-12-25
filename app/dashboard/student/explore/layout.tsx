import type { Metadata } from "next";

export const metadata: Metadata = { title: "Explore projects" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
