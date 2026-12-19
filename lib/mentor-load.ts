import type { LifecycleStage } from "@/types";
import { STAGES_ORDER } from "@/lib/stages";
import { isStalled } from "@/lib/department/metrics";

export interface MentorLoadRow {
  /** Mentor id when known, else the display name; two mentors never share a key. */
  key: string;
  mentor: string;
  total: number;
  byStage: Record<LifecycleStage, number>;
  /** Projects with no activity for STALE_DAYS; archived ones never count. */
  stalled: number;
}

type Row = { mentor_name: string; mentor_id?: string | null; current_stage: LifecycleStage; status: string; last_activity?: string };

/** Projects per mentor split by stage, busiest first, then by name. Archived projects are excluded from load. */
export function mentorStageLoad(projects: ReadonlyArray<Row>, now = Date.now()): MentorLoadRow[] {
  const byMentor = new Map<string, MentorLoadRow>();
  for (const p of projects) {
    if (p.status.toLowerCase() === "archived" || !STAGES_ORDER.includes(p.current_stage)) continue;
    // An id keeps same-named mentors apart; without one (sample data) the name is the key.
    const key = p.mentor_id ? `id:${p.mentor_id}` : p.mentor_id === null ? "unassigned" : `name:${p.mentor_name}`;
    let row = byMentor.get(key);
    if (!row) {
      row = {
        key,
        mentor: p.mentor_name,
        total: 0,
        byStage: Object.fromEntries(STAGES_ORDER.map((s) => [s, 0])) as Record<LifecycleStage, number>,
        stalled: 0,
      };
      byMentor.set(key, row);
    }
    row.total += 1;
    row.byStage[p.current_stage] += 1;
    if (isStalled(p, now)) row.stalled += 1;
  }
  return [...byMentor.values()].sort((a, b) => b.total - a.total || a.mentor.localeCompare(b.mentor));
}
