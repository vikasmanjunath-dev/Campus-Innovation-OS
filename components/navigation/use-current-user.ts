"use client";

import * as React from "react";
import { createClient } from "@/lib/supabase/client";
import { isDemoMode } from "@/lib/site";
import type { RoleConfig } from "./nav-config";

export interface CurrentUser {
  name: string;
  loading: boolean;
}

/** Demo mode shows the persona for the role; live mode reads the signed-in user (never a hard-coded name). */
export function useCurrentUser(role: RoleConfig): CurrentUser {
  const [state, setState] = React.useState<CurrentUser>({ name: isDemoMode ? role.persona : "", loading: !isDemoMode });

  React.useEffect(() => {
    if (isDemoMode) {
      setState({ name: role.persona, loading: false });
      return;
    }
    let cancelled = false;
    createClient()
      .auth.getUser()
      .then(({ data }) => {
        if (cancelled) return;
        const u = data.user;
        const name = (u?.user_metadata?.display_name as string | undefined) || u?.email?.split("@")[0] || "Account";
        setState({ name, loading: false });
      })
      .catch(() => !cancelled && setState({ name: "Account", loading: false }));
    return () => {
      cancelled = true;
    };
  }, [role.persona]);

  return state;
}
