import type { Metadata } from "next";

export const metadata: Metadata = { title: "Manage users" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
