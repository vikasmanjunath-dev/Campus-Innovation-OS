"use client";

import * as React from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useShowMore } from "@/components/ui/show-more";
import { Badge } from "@/components/ui/badge";
import { decideMembershipAction, listMembershipsAction, setMemberRoleAction, type MembershipRow } from "@/lib/admin/actions";
import { attempt } from "@/lib/attempt";

/** Membership approvals and the roster, for department and platform administrators. */
export function MembershipRoster({ platform = false }: { platform?: boolean }) {
  const [rows, setRows] = React.useState<MembershipRow[] | null>(null);
  const [busy, setBusy] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    listMembershipsAction().then(setRows, () => {
      setRows([]);
      setError("Could not load memberships. Refresh to try again.");
    });
  }, []);

  const [query, setQuery] = React.useState("");
  const [status, setStatus] = React.useState("all");
  const matches = (rows ?? []).filter(
    (r) =>
      (status === "all" || r.status === status) &&
      `${r.display_name} ${r.role} ${r.department}`.toLowerCase().includes(query.trim().toLowerCase())
  );
  const { visible, more } = useShowMore(matches);

  const changeRole = async (membershipId: string, role: string) => {
    setBusy(membershipId);
    setError(null);
    const result = await attempt(() => setMemberRoleAction({ membershipId, role: role as "student" }));
    if (!result.success) setError(result.error ?? "Could not change the role.");
    try {
      setRows(await listMembershipsAction());
    } finally {
      setBusy(null);
    }
  };

  const decide = async (membershipId: string, decision: "active" | "rejected") => {
    setBusy(membershipId);
    setError(null);
    const result = await attempt(() => decideMembershipAction({ membershipId, decision }));
    if (!result.success) setError(result.error ?? "Could not save the decision.");
    try {
      setRows(await listMembershipsAction());
    } finally {
      setBusy(null);
    }
  };

  const pending = rows?.filter((r) => r.status === "pending").length ?? 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base font-bold text-ink">Memberships</CardTitle>
        <CardDescription className="text-xs">
          {rows === null ? "Loading…" : `${rows.length} total, ${pending} awaiting approval`}
        </CardDescription>
      </CardHeader>
      {/* Holds the space the list will need, so the panels below do not jump. */}
      {rows === null && !error && <div aria-hidden className="min-h-[30rem]" />}
      <CardContent className={rows === null && !error ? "hidden" : undefined}>
        {error && <p role="alert" className="mb-3 text-xs text-ink">{error}</p>}
        {rows?.length === 0 && !error && <p className="text-xs text-ink-2">No memberships to manage.</p>}
        <div className="mb-3 flex flex-wrap gap-2">
          <input maxLength={100}
            type="search"
            aria-label="Search members"
            placeholder="Search name, role or department"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="min-w-0 flex-1 rounded-lg border border-hairline bg-surface px-3 py-1.5 text-xs text-ink"
          />
          <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-lg border border-hairline bg-surface px-2 py-1.5 h-6 text-xs text-ink">
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="active">Active</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
        {!!rows?.length && matches.length === 0 && <p className="text-xs text-ink-2">No members match.</p>}
        <ul className="divide-y divide-hairline">
          {visible.map((r) => (
            <li key={r.id} className="flex flex-col gap-2 py-2.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-ink">{r.display_name}</p>
                <p className="text-xs capitalize text-ink-2">
                  {r.role.replace("_", " ")} · {r.department}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {r.status === "active" && (platform || r.role === "student" || r.role === "mentor") && (
                  <select
                    aria-label={`Role of ${r.display_name}`}
                    value={r.role}
                    disabled={busy === r.id}
                    onChange={(e) => changeRole(r.id, e.target.value)}
                    className="rounded-lg border border-hairline bg-surface px-2 py-1 h-6 text-xs text-ink"
                  >
                    <option value="student">Student</option>
                    <option value="mentor">Mentor</option>
                    {platform && <option value="department_admin">Department admin</option>}
                    {platform && <option value="platform_admin">Platform admin</option>}
                  </select>
                )}
                <Badge variant={r.status === "pending" ? "pending" : "secondary"} className="capitalize">
                  {r.status}
                </Badge>
                {r.status === "pending" && (
                  <>
                    <Button size="sm" variant="secondary" disabled={busy === r.id} onClick={() => decide(r.id, "rejected")}>
                      Reject
                    </Button>
                    <Button size="sm" disabled={busy === r.id} onClick={() => decide(r.id, "active")}>
                      Approve
                    </Button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
        {more}
      </CardContent>
    </Card>
  );
}
