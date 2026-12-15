"use client";

import * as React from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { useReducedMotion } from "framer-motion";
import { useMounted } from "@/lib/hooks";

// Theme tokens, so every slice stays visible in light, dark and forced colours.
const SERIES = ["action", "success-ink", "warning-ink", "danger-ink", "ink-2", "ink"].map((t) => `rgb(var(--${t}))`);

interface AchievementCategoryChartProps {
  data: {
    category: string;
    label: string;
    count: number;
  }[];
}

export function AchievementCategoryChart({ data }: AchievementCategoryChartProps) {
  const mounted = useMounted();
  const reduceMotion = useReducedMotion();

  if (!mounted) {
    return <div className="h-64 w-full bg-fill animate-pulse rounded-lg" />;
  }

  const total = data.reduce((acc, curr) => acc + curr.count, 0);

  return (
    <div className="w-full h-64 pt-2">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Tooltip
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                const item = payload[0].payload;
                const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
                return (
                  <div className="rounded-lg border border-hairline bg-surface p-2.5 shadow-rest text-xs space-y-0.5">
                    <p className="font-bold text-ink">{item.label}</p>
                    <p className="text-link font-semibold">
                      {item.count} Verified Credential{item.count !== 1 ? "s" : ""} ({pct}%)
                    </p>
                    <p className="text-xs text-ink-2">
                      Faculty evidence verified
                    </p>
                  </div>
                );
              }
              return null;
            }}
          />
          <Legend
            verticalAlign="bottom"
            height={36}
            formatter={(value: string, entry: any) => (
              <span className="text-xs font-medium text-ink-2">
                {entry.payload.label} ({entry.payload.count})
              </span>
            )}
          />
          <Pie
            data={data}
            dataKey="count"
            nameKey="label"
            cx="50%"
            cy="45%"
            innerRadius={55}
            outerRadius={80}
            paddingAngle={3}
            isAnimationActive={!reduceMotion}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={SERIES[index % SERIES.length]} stroke="rgb(var(--surface))" />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
