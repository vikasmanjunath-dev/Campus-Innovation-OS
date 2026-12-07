"use client";

import * as React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { LifecycleStage } from "@/types";

interface StageDistributionChartProps {
  data: {
    stage: LifecycleStage;
    name: string;
    count: number;
    color: string;
    conversionPct: string;
  }[];
}

export function StageDistributionChart({ data }: StageDistributionChartProps) {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="h-64 w-full bg-fill animate-pulse rounded-lg" />;
  }

  return (
    <div className="w-full h-64 pt-2">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 10, right: 10, left: -20, bottom: 20 }}
        >
          <XAxis
            dataKey="name"
            tick={{ fill: "#64748b", fontSize: 11, fontWeight: 500 }}
            axisLine={{ stroke: "#e2e8f0" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "#64748b", fontSize: 11 }}
            axisLine={{ stroke: "#e2e8f0" }}
            tickLine={false}
            allowDecimals={false}
          />
          <Tooltip
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                const item = payload[0].payload;
                return (
                  <div className="rounded-lg border border-hairline bg-surface p-2.5 shadow-rest text-xs space-y-1">
                    <p className="font-bold text-ink">{item.name}</p>
                    <p className="text-link font-semibold">
                      {item.count} Active Project{item.count !== 1 ? "s" : ""}
                    </p>
                    <p className="text-xs text-ink-2">
                      Baseline Cohort Conversion: {item.conversionPct}
                    </p>
                  </div>
                );
              }
              return null;
            }}
          />
          <Bar dataKey="count" radius={[6, 6, 0, 0]}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
