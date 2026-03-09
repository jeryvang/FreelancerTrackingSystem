"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

export function ChartPeriodFilter({
  period,
  chartDate,
}: {
  period: "daily" | "weekly" | "monthly";
  chartDate: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const base = new URLSearchParams(searchParams.toString());

  function href(p: "daily" | "weekly" | "monthly") {
    const params = new URLSearchParams(base.toString());
    params.set("chartPeriod", p);
    return `/admin/reports?${params.toString()}`;
  }

  function hrefDate(dateVal: string) {
    const params = new URLSearchParams(base.toString());
    params.set("chartDate", dateVal);
    return `/admin/reports?${params.toString()}`;
  }

  function onDateChange(e: React.ChangeEvent<HTMLInputElement>) {
    const v = e.target.value;
    if (!v) return;
    router.push(hrefDate(v));
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <label className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
        <span>Date:</span>
        <input
          type="date"
          value={chartDate}
          onChange={onDateChange}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-800 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
        />
      </label>
      <span className="text-sm text-slate-500 dark:text-slate-400">Period:</span>
      <div className="flex gap-2">
      <Link
        href={href("daily")}
        className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
          period === "daily"
            ? "bg-violet-600 text-white dark:bg-violet-500"
            : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600"
        }`}
      >
        Daily
      </Link>
      <Link
        href={href("weekly")}
        className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
          period === "weekly"
            ? "bg-violet-600 text-white dark:bg-violet-500"
            : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600"
        }`}
      >
        Weekly
      </Link>
      <Link
        href={href("monthly")}
        className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
          period === "monthly"
            ? "bg-violet-600 text-white dark:bg-violet-500"
            : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600"
        }`}
      >
        Monthly
      </Link>
      </div>
    </div>
  );
}
