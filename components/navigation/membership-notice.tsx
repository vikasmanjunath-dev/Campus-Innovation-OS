"use client";

import * as React from "react";
import { getMembershipStatusAction } from "@/lib/auth/password";

/** Explains why pages are empty until a department administrator approves the account. */
export function MembershipNotice() {
  const [status, setStatus] = React.useState<string | null>(null);
  React.useEffect(() => {
    getMembershipStatusAction().then(setStatus).catch(() => {});
  }, []);
  if (status !== "pending" && status !== "rejected") return null;
  return (
    <p role="status" className="mb-4 rounded-xl border border-hairline bg-fill p-3 text-sm text-ink">
      {status === "pending"
        ? "Your account is waiting for approval from your department administrator. Some actions are unavailable until then."
        : "Your membership request was not approved. Contact your department administrator."}
    </p>
  );
}
