import { ExportCsv } from "@/components/ui/export-csv";
import { STAGES_ORDER, STAGE_META } from "@/lib/stages";
import { mentorStageLoad } from "@/lib/mentor-load";
import type { LifecycleStage } from "@/types";

type Row = { mentor_name: string; current_stage: LifecycleStage; status: string; last_activity?: string };

/** Mentor by stage grid of project counts, with stalled totals and a CSV of the same rows. */
export function MentorLoadTable({ projects, now }: { projects: ReadonlyArray<Row>; now?: number }) {
  const rows = mentorStageLoad(projects, now);
  if (rows.length === 0) {
    return <p className="text-xs text-ink-2">No active projects yet, so no mentor has a load to show.</p>;
  }
  const header = ["Mentor", ...STAGES_ORDER.map((s) => STAGE_META[s].label), "Total", "Stalled"];
  const csv = rows.map((r) => [r.mentor, ...STAGES_ORDER.map((s) => r.byStage[s]), r.total, r.stalled]);
  return (
    <div className="space-y-3">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <caption className="sr-only">Active projects per mentor at each lifecycle stage</caption>
          <thead>
            <tr className="border-b border-hairline text-ink-2">
              <th scope="col" className="py-2 pr-4 font-semibold">Mentor</th>
              {STAGES_ORDER.map((s) => (
                <th key={s} scope="col" className="py-2 pr-3 text-right font-semibold">{STAGE_META[s].label}</th>
              ))}
              <th scope="col" className="py-2 pr-3 text-right font-semibold">Total</th>
              <th scope="col" className="py-2 text-right font-semibold">Stalled</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.mentor} className="border-b border-hairline last:border-0">
                <th scope="row" className="py-2 pr-4 font-medium text-ink">{r.mentor}</th>
                {STAGES_ORDER.map((s) => (
                  <td key={s} className="py-2 pr-3 text-right">{r.byStage[s]}</td>
                ))}
                <td className="py-2 pr-3 text-right font-medium">{r.total}</td>
                <td className="py-2 text-right">{r.stalled}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ExportCsv name="mentor-load" header={header} rows={csv} />
    </div>
  );
}
