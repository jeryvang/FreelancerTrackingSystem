"use client";

import { useRouter, useSearchParams } from "next/navigation";

export function PeriodFilter({
  range,
  dateValue,
}: {
  range: "week" | "month";
  dateValue: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function setParams(newRange: "week" | "month", newDate: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("range", newRange);
    params.set("date", newDate);
    router.push(`?${params.toString()}`);
  }

  function onRangeChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const newRange = e.target.value as "week" | "month";
    const d = new Date(dateValue);
    if (Number.isNaN(d.getTime())) {
      setParams(newRange, new Date().toISOString().slice(0, 10));
      return;
    }
    if (newRange === "week") {
      setParams("week", d.toISOString().slice(0, 10));
    } else {
      setParams("month", `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
    }
  }

  function onDateChange(e: React.ChangeEvent<HTMLInputElement>) {
    const v = e.target.value;
    if (!v) return;
    setParams(range, v);
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
        <span>View by:</span>
        <select
          value={range}
          onChange={onRangeChange}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-800 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
        >
          <option value="week">Week</option>
          <option value="month">Month</option>
        </select>
      </label>
      {range === "week" ? (
        <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
          <span>Week of:</span>
          <input
            type="date"
            value={dateValue}
            onChange={onDateChange}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-800 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
          />
        </label>
      ) : (
        <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
          <span>Month:</span>
          <input
            type="month"
            value={dateValue}
            onChange={(e) => setParams("month", e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-800 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
          />
        </label>
      )}
    </div>
  );
}
