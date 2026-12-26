import { ExportCsv } from "@/components/ui/export-csv";
import { STAGE_META } from "@/lib/stages";
import { stageSnapshot } from "@/lib/stage-summary";
import type { LifecycleStage } from "@/types";

type Row = { current_stage: LifecycleStage; status: string; last_activity?: string };

/** Table of projects per stage with share and stalled counts, plus a CSV of the same rows. */
export function StageSnapshot({ projects, now }: { projects: ReadonlyArray<Row>; now?: number }) {
  const rows = stageSnapshot(projects, now);
  const header = ["Stage", "Projects", "Share (%)", "Stalled"];
  const csvRows = rows.map((r) => [STAGE_META[r.stage].label, r.count, r.percent, r.stalled]);
  return (
    <section aria-label="Stage snapshot" className="space-y-3">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <caption className="sr-only">Projects, share and stalled projects at each lifecycle stage</caption>
          <thead>
            <tr className="border-b border-hairline text-ink-2">
              <th scope="col" className="py-2 pr-4 font-semibold">Stage</th>
              <th scope="col" className="py-2 pr-4 text-right font-semibold">Projects</th>
              <th scope="col" className="py-2 pr-4 text-right font-semibold">Share</th>
              <th scope="col" className="py-2 text-right font-semibold">Stalled</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.stage} className="border-b border-hairline last:border-0">
                <th scope="row" className="py-2 pr-4 font-medium text-ink">{STAGE_META[r.stage].label}</th>
                <td className="py-2 pr-4 text-right">{r.count}</td>
                <td className="py-2 pr-4 text-right">{r.percent}%</td>
                <td className="py-2 text-right">{r.stalled}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ExportCsv name="stage-snapshot" header={header} rows={csvRows} />
    </section>
  );
}
