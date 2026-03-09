import { prisma } from "@/lib/db";
import Link from "next/link";
import { AdminReportsSearch } from "./AdminReportsSearch";
import { ChartPeriodFilter } from "./ChartPeriodFilter";
import { RankingChartClient } from "./RankingChartClient";
import { Suspense } from "react";

function getTodayBounds() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

/** Chart range from a selected date + period (day = that date, week = week containing date, month = month containing date). */
function getChartPeriodBoundsFromDate(
  dateStr: string,
  period: "daily" | "weekly" | "monthly"
) {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) {
    const today = new Date();
    return getChartPeriodBoundsFromDate(today.toISOString().slice(0, 10), period);
  }
  const end = new Date(d);
  const start = new Date(d);
  if (period === "daily") {
    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);
    return { start, end };
  }
  if (period === "weekly") {
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    start.setDate(diff);
    start.setHours(0, 0, 0, 0);
    end.setDate(start.getDate() + 6);
    end.setHours(23, 59, 59, 999);
    return { start, end };
  }
  start.setDate(1);
  start.setHours(0, 0, 0, 0);
  end.setMonth(end.getMonth() + 1, 0);
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

type SortBy = "freelancer" | "totalReports" | "todayReports";
type SortOrder = "asc" | "desc";

function buildSortUrl(
  base: URLSearchParams,
  column: SortBy,
  currentSort: SortBy,
  currentOrder: SortOrder
): string {
  const params = new URLSearchParams(base.toString());
  const nextOrder: SortOrder =
    currentSort === column && currentOrder === "asc" ? "desc" : "asc";
  params.set("sortBy", column);
  params.set("order", nextOrder);
  return `/admin/reports?${params.toString()}`;
}

export default async function AdminReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; sortBy?: string; order?: string; chartPeriod?: string; chartDate?: string }>;
}) {
  const { start: todayStart, end: todayEnd } = getTodayBounds();
  const params = await searchParams;
  const search = (params.search ?? "").trim();
  const chartPeriod: "daily" | "weekly" | "monthly" =
    params.chartPeriod === "weekly" || params.chartPeriod === "monthly"
      ? params.chartPeriod
      : "daily";
  const todayStr = new Date().toISOString().slice(0, 10);
  const chartDate = params.chartDate ?? todayStr;
  const sortBy: SortBy =
    params.sortBy === "totalReports" || params.sortBy === "todayReports"
      ? params.sortBy
      : "freelancer";
  const order: SortOrder = params.order === "desc" ? "desc" : "asc";

  const whereUser = { role: "freelancer" as const };
  if (search) {
    (whereUser as Record<string, unknown>).OR = [
      { username: { contains: search } },
      { name: { contains: search } },
    ];
  }

  const baseQuery = new URLSearchParams();
  if (search) baseQuery.set("search", search);
  baseQuery.set("chartPeriod", chartPeriod);
  baseQuery.set("chartDate", chartDate);

  const { start: chartStart, end: chartEnd } = getChartPeriodBoundsFromDate(chartDate, chartPeriod);

  const [freelancersRaw, todayCounts, chartPeriodCounts] = await Promise.all([
    prisma.user.findMany({
      where: whereUser,
      select: {
        id: true,
        username: true,
        name: true,
        _count: { select: { reports: true } },
      },
      orderBy: { username: "asc" },
    }),
    prisma.report.groupBy({
      by: ["userId"],
      where: { date: { gte: todayStart, lte: todayEnd } },
      _count: { id: true },
    }),
    prisma.report.groupBy({
      by: ["userId"],
      where: { date: { gte: chartStart, lte: chartEnd } },
      _count: { id: true },
    }),
  ]);

  const todayByUser: Record<string, number> = {};
  todayCounts.forEach((r) => {
    todayByUser[r.userId] = r._count.id;
  });

  const chartCountByUser: Record<string, number> = {};
  chartPeriodCounts.forEach((r) => {
    chartCountByUser[r.userId] = r._count.id;
  });

  const rankingChartData = freelancersRaw
    .map((u) => ({
      name: u.name || u.username,
      count: chartCountByUser[u.id] ?? 0,
    }))
    .sort((a, b) => b.count - a.count);

  const freelancers = [...freelancersRaw].sort((a, b) => {
    const nameA = (a.name || a.username).toLowerCase();
    const nameB = (b.name || b.username).toLowerCase();
    const totalA = a._count.reports;
    const totalB = b._count.reports;
    const todayA = todayByUser[a.id] ?? 0;
    const todayB = todayByUser[b.id] ?? 0;
    let cmp = 0;
    if (sortBy === "freelancer") {
      cmp = nameA.localeCompare(nameB);
    } else if (sortBy === "totalReports") {
      cmp = totalA - totalB;
    } else {
      cmp = todayA - todayB;
    }
    return order === "asc" ? cmp : -cmp;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-800 dark:text-white sm:text-3xl">All Reports</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Report count per freelancer. View activity history and message screenshots.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-[#1e2433] sm:p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <h2 className="text-sm font-medium text-slate-700 dark:text-slate-300 shrink-0">
            Personal ranking – report counts by freelancer
          </h2>
          <Suspense fallback={null}>
            <ChartPeriodFilter period={chartPeriod} chartDate={chartDate} />
          </Suspense>
        </div>
        <RankingChartClient data={rankingChartData} period={chartPeriod} />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden dark:border-slate-700 dark:bg-[#1e2433]">
        <div className="flex flex-col gap-3 border-b border-slate-200 bg-slate-50/50 px-4 py-3 dark:border-slate-700 dark:bg-slate-800/30 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-sm font-medium text-slate-600 dark:text-slate-300">Reports table</span>
          <Suspense fallback={<div className="h-10 w-48 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-700" />}>
            <AdminReportsSearch />
          </Suspense>
        </div>
        <div className="responsive-table-wrap">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-left dark:border-slate-700 dark:bg-slate-800/50">
                <th className="px-3 py-2.5 sm:px-4 sm:py-3 font-medium text-slate-600 dark:text-slate-300">
                  <Link
                    href={buildSortUrl(baseQuery, "freelancer", sortBy, order)}
                    className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                    title="Sort by Freelancer"
                  >
                    Freelancer
                    <span className="text-slate-400 dark:text-slate-500" aria-hidden>
                      {sortBy === "freelancer" ? (order === "asc" ? " ↑" : " ↓") : " ↕"}
                    </span>
                  </Link>
                </th>
                <th className="px-3 py-2.5 sm:px-4 sm:py-3 font-medium text-slate-600 dark:text-slate-300">
                  <Link
                    href={buildSortUrl(baseQuery, "totalReports", sortBy, order)}
                    className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                    title="Sort by Total reports"
                  >
                    Total reports
                    <span className="text-slate-400 dark:text-slate-500" aria-hidden>
                      {sortBy === "totalReports" ? (order === "asc" ? " ↑" : " ↓") : " ↕"}
                    </span>
                  </Link>
                </th>
                <th className="px-3 py-2.5 sm:px-4 sm:py-3 font-medium text-slate-600 dark:text-slate-300">
                  <Link
                    href={buildSortUrl(baseQuery, "todayReports", sortBy, order)}
                    className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                    title="Sort by Today reports"
                  >
                    Today reports
                    <span className="text-slate-400 dark:text-slate-500" aria-hidden>
                      {sortBy === "todayReports" ? (order === "asc" ? " ↑" : " ↓") : " ↕"}
                    </span>
                  </Link>
                </th>
                <th className="px-3 py-2.5 sm:px-4 sm:py-3 font-medium text-slate-600 dark:text-slate-300">Detail</th>
              </tr>
            </thead>
            <tbody>
              {freelancers.map((u) => (
                <tr key={u.id} className="border-b border-slate-100 last:border-0 dark:border-slate-700">
                  <td className="px-3 py-2.5 sm:px-4 sm:py-3 text-slate-800 dark:text-slate-200 min-w-[120px]">
                    {u.name || u.username}
                  </td>
                  <td className="px-3 py-2.5 sm:px-4 sm:py-3 text-slate-800 dark:text-slate-200">
                    {u._count.reports}
                  </td>
                  <td className="px-3 py-2.5 sm:px-4 sm:py-3 text-slate-800 dark:text-slate-200">
                    {todayByUser[u.id] ?? 0}
                  </td>
                  <td className="px-3 py-2.5 sm:px-4 sm:py-3">
                    <Link
                      href={`/admin/reports/${u.id}`}
                      className="text-violet-500 hover:text-violet-400 dark:text-violet-400 dark:hover:text-violet-300 font-medium"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
              {freelancers.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-3 py-8 sm:px-4 text-center text-slate-500 dark:text-slate-400">
                    No freelancers yet.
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
