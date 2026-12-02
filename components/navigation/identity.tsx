"use client";

import * as React from "react";
import { createClient } from "@/lib/supabase/client";
import { isDemoMode } from "@/lib/site";
import { getMyDepartmentNameAction } from "@/lib/auth/password";

/** The signed-in person's name; demo mode shows the given persona. */
export function MyName({ demo }: { demo: string }) {
  const [name, setName] = React.useState(isDemoMode ? demo : "");
  React.useEffect(() => {
    if (isDemoMode) return;
    createClient()
      .auth.getUser()
      .then(({ data }) => setName((data.user?.user_metadata?.display_name as string) || data.user?.email || ""))
      .catch(() => {});
  }, []);
  return <>{name || "Your workspace"}</>;
}

export function MyDepartment() {
  const [name, setName] = React.useState("");
  React.useEffect(() => {
    getMyDepartmentNameAction().then(setName).catch(() => {});
  }, []);
  return <>{isDemoMode ? "Dept of Computer Science & Engineering" : name || "Your department"}</>;
}
