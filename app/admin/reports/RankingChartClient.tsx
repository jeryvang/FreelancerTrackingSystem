"use client";

import dynamic from "next/dynamic";
import type { RankingChartPoint } from "./RankingChart";

const RankingChart = dynamic(
  () => import("./RankingChart").then((m) => ({ default: m.RankingChart })),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-[280px] items-center justify-center text-sm text-slate-500 dark:text-slate-400">
        Loading chart…
      </div>
    ),
  }
);

export function RankingChartClient({
  data,
  period,
}: {
  data: RankingChartPoint[];
  period: "daily" | "weekly" | "monthly";
}) {
  return <RankingChart data={data} period={period} />;
}
