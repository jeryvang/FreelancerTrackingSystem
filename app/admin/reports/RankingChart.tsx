"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

export type RankingChartPoint = { name: string; count: number };

const CHART_HEIGHT = 280;
const BAR_COLOR = "#8b5cf6";

export function RankingChart({
  data,
  period,
}: {
  data: RankingChartPoint[];
  period: "daily" | "weekly" | "monthly";
}) {
  if (data.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
        No data for this period.
      </p>
    );
  }
  return (
    <div className="w-full min-w-0 overflow-hidden" style={{ minHeight: CHART_HEIGHT }}>
      <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
        <BarChart
          data={data}
          margin={{ top: 16, right: 16, left: 8, bottom: 56 }}
          barCategoryGap="20%"
          barGap={8}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="opacity-20" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 12 }}
            angle={0}
            textAnchor="middle"
            height={48}
            interval={0}
            stroke="currentColor"
            className="text-slate-500 dark:text-slate-400"
            tickMargin={8}
          />
          <YAxis
            tick={{ fontSize: 11 }}
            allowDecimals={false}
            stroke="currentColor"
            className="text-slate-500 dark:text-slate-400"
            width={28}
          />
          <Tooltip
            contentStyle={{
              borderRadius: "8px",
              border: "1px solid rgb(203 213 225)",
              background: "rgb(248 250 252)",
            }}
            formatter={(value: number) => [value, "Reports"]}
            labelFormatter={(label) => `Freelancer: ${label}`}
          />
          <Bar
            dataKey="count"
            fill={BAR_COLOR}
            radius={[4, 4, 0, 0]}
            name="Reports"
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
