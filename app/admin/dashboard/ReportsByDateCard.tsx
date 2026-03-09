"use client";

import { useRouter, useSearchParams } from "next/navigation";

export function ReportsByDateCard({
  date,
  count,
}: {
  date: string;
  count: number;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function handleDateChange(e: React.ChangeEvent<HTMLInputElement>) {
    const value = e.target.value;
    if (!value) return;
    const params = new URLSearchParams(searchParams.toString());
    params.set("date", value);
    router.push(`/admin/dashboard?${params.toString()}`);
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-[#1e2433]">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400">Reports on selected date</p>
          <p className="mt-1 text-2xl font-semibold text-slate-800 dark:text-white sm:text-3xl">{count}</p>
        </div>
        <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
          <span>Date:</span>
          <input
            type="date"
            value={date}
            onChange={handleDateChange}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-800 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
          />
        </label>
      </div>
    </div>
  );
}
