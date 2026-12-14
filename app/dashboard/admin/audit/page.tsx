import { formatDate } from "@/lib/format";
import Link from "next/link";
import { ExportAudit } from "@/components/mentor/export-audit";
import { listAuditAction } from "@/lib/admin/actions";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ShieldAlert,
  ArrowLeft,
  Lock,
} from "lucide-react";

export const dynamic = "force-dynamic";

const PAGE = 50;

export default async function AdminAuditPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const page = Math.max(1, Math.floor(Number((await searchParams).page)) || 1);
  // One extra row tells whether an older page exists.
  const rows = await listAuditAction(PAGE + 1, (page - 1) * PAGE);
  const events = rows.slice(0, PAGE);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-hairline pb-5">
        <div>
          <div className="flex items-center gap-2">
            <Link
              href="/dashboard/admin"
              aria-label="Back"
              className="inline-flex min-h-[24px] min-w-[24px] items-center justify-center text-ink-2 hover:text-ink-2 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <h1 className="text-xl md:text-2xl font-bold text-ink tracking-tight flex items-center gap-2">
              <ShieldAlert className="h-6 w-6 text-link" />
              <span>Security & Audit Logs</span>
            </h1>
            <Badge className="bg-inverse text-on-inverse">
              Append-only
            </Badge>
          </div>
          <p className="text-xs text-ink-2 mt-1">
            Append-only log of lifecycle decisions, reviews and membership changes.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="text-xs flex items-center gap-1">
            <Lock className="h-3 w-3 text-success-ink" />
            <span>No edits or deletes</span>
          </Badge>
        </div>
      </div>

      <ExportAudit />

      {/* Audit Events List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base font-bold text-ink">
                Institutional Security Trail
              </CardTitle>
              <CardDescription className="text-xs">
                Stage approvals, achievement reviews and membership decisions
              </CardDescription>
            </div>
            
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {events.length === 0 && <p className="text-xs text-ink-2">No events visible to this account.</p>}
            {events.map((event) => (
              <div key={event.id} className="flex flex-col gap-1 rounded-lg border border-hairline p-3 text-xs sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-ink">{event.action}</span>
                    <span className="text-ink-2">{event.actor}</span>
                  </div>
                  <p className="break-words text-ink-2">{event.target}</p>
                </div>
                <time dateTime={event.created_at} className="text-ink-2">{formatDate(event.created_at)}</time>
              </div>
            ))}
          </div>
          <nav aria-label="Audit pages" className="flex justify-between pt-3 text-sm">
            {page > 1 ? <Link href={`/dashboard/admin/audit?page=${page - 1}`} className="text-link">Newer</Link> : <span />}
            {rows.length > PAGE && <Link href={`/dashboard/admin/audit?page=${page + 1}`} className="text-link">Older</Link>}
          </nav>
        </CardContent>
      </Card>
    </div>
  );
}
