"use client";

import * as React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { LifecycleStage } from "@/types";
import { useReducedMotion } from "framer-motion";
import { useMounted } from "@/lib/hooks";

interface StageDistributionChartProps {
  data: {
    stage: LifecycleStage;
    name: string;
    count: number;
    conversionPct: string;
  }[];
}

export function StageDistributionChart({ data }: StageDistributionChartProps) {
  const mounted = useMounted();
  const reduceMotion = useReducedMotion();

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
            tick={{ fill: "rgb(var(--ink-2))", fontSize: 11, fontWeight: 500 }}
            axisLine={{ stroke: "var(--hairline)" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "rgb(var(--ink-2))", fontSize: 11 }}
            axisLine={{ stroke: "var(--hairline)" }}
            tickLine={false}
            allowDecimals={false}
          />
          <Tooltip
            cursor={{ fill: "var(--fill)" }}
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
          <Bar dataKey="count" fill="rgb(var(--action))" radius={[6, 6, 0, 0]} isAnimationActive={!reduceMotion} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
