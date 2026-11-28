import type { DepartmentMetrics } from "@/lib/department/actions";

/** Projects created and stages approved per month. A table, so the figures are readable without the bars. */
export function MonthlyTrend({ months }: { months: DepartmentMetrics["monthly"] }) {
  const max = Math.max(1, ...months.flatMap((m) => [m.created, m.advanced]));
  const cell = (value: number, tone: string) => (
    <td className="py-1.5 pr-3">
      <span className="flex items-center gap-2">
        <span className="w-6 text-right tabular-nums text-ink">{value}</span>
        <span aria-hidden className={`h-2 rounded-full ${tone}`} style={{ width: `${(value / max) * 100}%`, maxWidth: "8rem" }} />
      </span>
    </td>
  );
  return (
    <section className="rounded-xl border border-hairline bg-surface p-4">
      <table className="w-full text-left text-xs">
        <caption className="mb-2 text-left text-sm font-semibold text-ink">Last six months</caption>
        <thead className="text-ink-2">
          <tr><th scope="col" className="py-1 pr-3">Month</th><th scope="col">Projects created</th><th scope="col">Stages approved</th></tr>
        </thead>
        <tbody className="divide-y divide-hairline">
          {months.map((m) => (
            <tr key={m.month}>
              <th scope="row" className="py-1.5 pr-3 font-medium text-ink">{m.month}</th>
              {cell(m.created, "bg-inverse")}
              {cell(m.advanced, "bg-action")}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
