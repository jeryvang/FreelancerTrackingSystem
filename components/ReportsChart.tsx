"use client";

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

type ChartData = { month: string; reports: number }[];

export function ReportsChart({ data }: { data: ChartData }) {
  if (data.length === 0) return null;
  return (
    <div className="h-48 w-full min-w-0 sm:h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <XAxis dataKey="month" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="reports" fill="#8b5cf6" radius={[6, 6, 0, 0]} name="Reports" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
