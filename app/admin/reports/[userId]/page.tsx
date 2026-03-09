import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { formatReportDateTime } from "@/lib/format";
import Link from "next/link";
import { ReportsChart } from "@/components/ReportsChart";
import { PeriodFilter } from "./PeriodFilter";
import { Suspense } from "react";

function getWeekBounds(dateStr: string) {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return null;
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  const start = new Date(d);
  start.setDate(diff);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

function getMonthBounds(monthStr: string) {
  const [y, m] = monthStr.split("-").map(Number);
  if (!y || !m || m < 1 || m > 12) return null;
  const start = new Date(y, m - 1, 1, 0, 0, 0, 0);
  const end = new Date(y, m, 0, 23, 59, 59, 999);
  return { start, end };
}

export default async function AdminFreelancerReportDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ userId: string }>;
  searchParams: Promise<{ range?: string; date?: string }>;
}) {
  const { userId } = await params;
  const sp = await searchParams;

  const user = await prisma.user.findFirst({
    where: { id: userId, role: "freelancer" },
    select: { id: true, username: true, name: true },
  });
  if (!user) notFound();

  const range = sp.range === "month" ? "month" : "week";
  const today = new Date();
  const defaultDate = range === "week"
    ? today.toISOString().slice(0, 10)
    : `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;
  const dateParam = sp.date ?? defaultDate;

  const bounds = range === "week"
    ? getWeekBounds(dateParam)
    : getMonthBounds(dateParam);

  const effectiveBounds = bounds ?? (range === "week" ? getWeekBounds(today.toISOString().slice(0, 10))! : getMonthBounds(`${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`)!);
  const effectiveDate = bounds ? dateParam : defaultDate;

  const reports = await prisma.report.findMany({
    where: {
      userId,
      date: { gte: effectiveBounds.start, lte: effectiveBounds.end },
    },
    orderBy: { date: "asc" },
  });

  let chartData: { month: string; reports: number }[] = [];
  if (range === "week") {
    const start = new Date(effectiveBounds.start);
    const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    chartData = labels.map((label, i) => {
      const d = new Date(start);
      d.setDate(d.getDate() + i);
      d.setHours(0, 0, 0, 0);
      const next = new Date(d);
      next.setDate(next.getDate() + 1);
      const count = reports.filter((r) => {
        const t = new Date(r.date).getTime();
        return t >= d.getTime() && t < next.getTime();
      }).length;
      const short = d.toLocaleDateString("en-US", { month: "numeric", day: "numeric" });
      return { month: `${label} ${short}`, reports: count };
    });
  } else {
    const start = new Date(effectiveBounds.start);
    const end = new Date(effectiveBounds.end);
    const weeks: { month: string; reports: number }[] = [];
    let weekStart = new Date(start);
    let w = 1;
    while (weekStart.getTime() <= end.getTime()) {
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 6);
      weekEnd.setHours(23, 59, 59, 999);
      const count = reports.filter((r) => {
        const t = new Date(r.date).getTime();
        return t >= weekStart.getTime() && t <= weekEnd.getTime();
      }).length;
      weeks.push({ month: `Week ${w}`, reports: count });
      weekStart.setDate(weekStart.getDate() + 7);
      w++;
    }
    chartData = weeks;
  }

  const displayName = user.name || user.username;

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/reports"
          className="text-sm text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white"
        >
          ← All Reports
        </Link>
        <h1 className="mt-1 text-2xl font-semibold text-slate-800 dark:text-white sm:text-3xl">
          {displayName}
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          View reports by week or month. Select a period to see chart and details.
        </p>
      </div>

      <Suspense fallback={<div className="h-10 w-32 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-700" />}>
        <PeriodFilter range={range} dateValue={effectiveDate} />
      </Suspense>

      {chartData.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-[#1e2433]">
          <p className="mb-4 text-sm font-medium text-slate-700 dark:text-slate-300">
            Reports in selected {range === "week" ? "week" : "month"}
          </p>
          <ReportsChart data={chartData} />
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden dark:border-slate-700 dark:bg-[#1e2433]">
        <div className="border-b border-slate-200 px-4 py-3 dark:border-slate-700">
          <h2 className="font-medium text-slate-800 dark:text-white text-sm sm:text-base">
            Reports detail ({reports.length} in period)
          </h2>
        </div>
        <div className="responsive-table-wrap">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-left dark:border-slate-700 dark:bg-slate-800/50">
                <th className="px-3 py-2.5 sm:px-4 sm:py-3 font-medium text-slate-600 dark:text-slate-300">Date & time</th>
                <th className="px-3 py-2.5 sm:px-4 sm:py-3 font-medium text-slate-600 dark:text-slate-300">Screenshot</th>
                <th className="px-3 py-2.5 sm:px-4 sm:py-3 font-medium text-slate-600 dark:text-slate-300">Job URL</th>
                <th className="px-3 py-2.5 sm:px-4 sm:py-3 font-medium text-slate-600 dark:text-slate-300">Job budget</th>
                <th className="px-3 py-2.5 sm:px-4 sm:py-3 font-medium text-slate-600 dark:text-slate-300">Notes</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((r) => (
                <tr key={r.id} className="border-b border-slate-100 last:border-0 dark:border-slate-700">
                  <td className="px-3 py-2.5 sm:px-4 sm:py-3 text-slate-800 dark:text-slate-200 whitespace-nowrap">
                    {formatReportDateTime(r.date)}
                  </td>
                  <td className="px-3 py-2.5 sm:px-4 sm:py-3">
                    {r.imagePath ? (
                      <a
                        href={r.imagePath}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-violet-500 hover:text-violet-400 dark:text-violet-400 dark:hover:text-violet-300"
                      >
                        View
                      </a>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="max-w-[140px] sm:max-w-[200px] truncate px-3 py-2.5 sm:px-4 sm:py-3">
                    {r.jobUrl ? (
                      <a
                        href={r.jobUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-violet-500 hover:text-violet-400 dark:text-violet-400 dark:hover:text-violet-300"
                      >
                        Link
                      </a>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-3 py-2.5 sm:px-4 sm:py-3 text-slate-600 dark:text-slate-400">{r.jobBudget ?? "—"}</td>
                  <td className="max-w-[180px] sm:max-w-xs truncate px-3 py-2.5 sm:px-4 sm:py-3 text-slate-600 dark:text-slate-400" title={[r.notes, r.jobDescription].filter(Boolean).join("\n\n") || undefined}>
                    {r.notes ?? r.jobDescription ?? "—"}
                  </td>
                </tr>
              ))}
              {reports.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-3 py-8 sm:px-4 text-center text-slate-500 dark:text-slate-400">
                    No reports in this period.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
