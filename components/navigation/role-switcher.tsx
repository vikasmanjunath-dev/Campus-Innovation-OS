"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Segmented } from "@/components/ui/segmented";
import { ROLES, type RoleConfig, type RoleKey } from "./nav-config";

/**
 * Demo-only role preview. In a live workspace roles come from the server
 * (department memberships), so the switcher is not rendered there.
 */
export function RoleSwitcher({ role, className, collapse = true }: { role: RoleConfig; className?: string; collapse?: boolean }) {
  const router = useRouter();
  return (
    <Segmented<RoleKey>
      label="Preview workspace as"
      value={role.key}
      onChange={(key) => router.push(ROLES.find((r) => r.key === key)!.home)}
      hideLabelsBelow={collapse ? "xl" : undefined}
      className={className}
      options={ROLES.map((r) => ({ value: r.key, label: r.short, icon: r.icon, ariaLabel: `${r.label} workspace` }))}
    />
  );
}
