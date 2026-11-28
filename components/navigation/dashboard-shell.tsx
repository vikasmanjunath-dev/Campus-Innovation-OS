"use client";

import * as React from "react";
import { LoadFailure } from "./load-failure";
import { MembershipNotice } from "./membership-notice";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";
import { MobileNav } from "./mobile-nav";
import { MenuSheet } from "./menu-sheet";

/** Sidebar (≥1024) · glass top bar · content · bottom tab bar (<1024). Page scrolls normally (no nested scroller). */
export function DashboardShell({ children }: { children: React.ReactNode }) {
  const [menu, setMenu] = React.useState(false);
  return (
    <div className="flex min-h-svh w-full bg-canvas">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main id="main" tabIndex={-1} className="mx-auto w-full max-w-[1120px] flex-1 px-5 pb-28 pt-6 outline-none sm:px-8 lg:pb-16 lg:pt-10">
          <LoadFailure />
          <MembershipNotice />
          {children}
        </main>
      </div>
      <MobileNav onMenu={() => setMenu(true)} />
      <MenuSheet open={menu} onClose={() => setMenu(false)} />
    </div>
  );
}
