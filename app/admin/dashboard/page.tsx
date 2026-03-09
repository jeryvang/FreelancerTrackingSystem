import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatReportDateTime } from "@/lib/format";
import Link from "next/link";
import { ReportsChart } from "@/components/ReportsChart";
import { ReportsByDateCard } from "./ReportsByDateCard";
import { Suspense } from "react";

function getDateBounds(dateStr: string) {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return null;
  const start = new Date(d);
  start.setHours(0, 0, 0, 0);
  const end = new Date(d);
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  const session = await getServerSession(authOptions);
  const username = (session?.user as { username?: string } | undefined)?.username ?? "Admin";
  const displayName = username;

  const params = await searchParams;
  const today = new Date();
  const dateStr = params.date ?? today.toISOString().slice(0, 10);
  const bounds = getDateBounds(dateStr);
  const effectiveDate = bounds ? dateStr : today.toISOString().slice(0, 10);
  const effectiveBounds = bounds ?? (() => {
    const s = new Date(today);
    s.setHours(0, 0, 0, 0);
    const e = new Date(today);
    e.setHours(23, 59, 59, 999);
    return { start: s, end: e };
  })();

  const [reportsOnDateCount, userCount, recentReports, todayCounts, allFreelancers] = await Promise.all([
    prisma.report.count({
      where: { date: { gte: effectiveBounds.start, lte: effectiveBounds.end } },
    }),
    prisma.user.count({ where: { role: "freelancer" } }),
    prisma.report.findMany({
      take: 10,
      orderBy: { date: "desc" },
      include: { user: { select: { username: true, name: true } } },
    }),
    prisma.report.groupBy({
      by: ["userId"],
      where: { date: { gte: effectiveBounds.start, lte: effectiveBounds.end } },
      _count: { id: true },
    }),
    prisma.user.findMany({
      where: { role: "freelancer" },
      select: { id: true, username: true, name: true },
    }),
  ]);

  const countByUser: Record<string, number> = {};
  todayCounts.forEach((r) => { countByUser[r.userId] = r._count.id; });
  const withCount = allFreelancers
    .map((u) => ({ ...u, count: countByUser[u.id] ?? 0 }))
    .sort((a, b) => b.count - a.count);
  const top3 = withCount.slice(0, 3);
  const worst3 = withCount.slice(-3).reverse();

  const start = new Date();
  start.setMonth(start.getMonth() - 5);
  start.setDate(1);
  start.setHours(0, 0, 0, 0);
  const reportsForChart = await prisma.report.findMany({
    where: { date: { gte: start } },
    select: { date: true },
  });
  const monthCount: Record<string, number> = {};
  for (let i = 0; i < 6; i++) {
    const d = new Date();
    d.setMonth(d.getMonth() - (5 - i));
    const key = d.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
    monthCount[key] = 0;
  }
  reportsForChart.forEach((r) => {
    const key = new Date(r.date).toLocaleDateString("en-US", { month: "short", year: "2-digit" });
    if (key in monthCount) monthCount[key]++;
  });
  const chartData = Object.entries(monthCount).map(([month, reports]) => ({ month, reports }));

  return (
    <div className="space-y-6 sm:space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-slate-800 dark:text-white sm:text-3xl">
          Welcome back, {displayName}!
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Your admin dashboard. View freelancers and reports here.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Suspense fallback={<div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-[#1e2433] animate-pulse h-24" />}>
          <ReportsByDateCard date={effectiveDate} count={reportsOnDateCount} />
        </Suspense>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-[#1e2433]">
          <p className="text-sm text-slate-500 dark:text-slate-400">Freelancers</p>
          <p className="mt-1 text-2xl font-semibold text-slate-800 dark:text-white sm:text-3xl">{userCount}</p>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-[#1e2433]">
          <h2 className="text-sm font-medium text-slate-700 dark:text-slate-300">Top 3 members (selected date)</h2>
          <ul className="mt-3 space-y-2">
            {top3.length === 0 ? (
              <li className="text-sm text-slate-500 dark:text-slate-400">No freelancers yet.</li>
            ) : (
              top3.map((u, i) => (
                <li key={u.id} className="flex items-center justify-between text-sm">
                  <span className="text-slate-800 dark:text-slate-200">
                    {i + 1}. {u.name || u.username}
                  </span>
                  <span className="font-medium text-violet-600 dark:text-violet-400">{u.count} reports</span>
                </li>
              ))
            )}
          </ul>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-[#1e2433]">
          <h2 className="text-sm font-medium text-slate-700 dark:text-slate-300">Bottom 3 members (selected date)</h2>
          <ul className="mt-3 space-y-2">
            {worst3.length === 0 ? (
              <li className="text-sm text-slate-500 dark:text-slate-400">No freelancers yet.</li>
            ) : (
              worst3.map((u, i) => (
                <li key={u.id} className="flex items-center justify-between text-sm">
                  <span className="text-slate-800 dark:text-slate-200">
                    {i + 1}. {u.name || u.username}
                  </span>
                  <span className="font-medium text-slate-600 dark:text-slate-400">{u.count} reports</span>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
      {chartData.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-[#1e2433]">
          <p className="mb-4 text-sm font-medium text-slate-700 dark:text-slate-300">Reports by month</p>
          <ReportsChart data={chartData} />
        </div>
      )}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-[#1e2433] overflow-hidden">
        <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 dark:border-slate-700">
          <h2 className="font-medium text-slate-800 dark:text-white text-sm sm:text-base">Recent reports</h2>
          <Link
            href="/admin/reports"
            className="text-sm font-medium text-violet-600 hover:text-violet-500 dark:text-violet-400 dark:hover:text-violet-300 shrink-0"
          >
            View all
          </Link>
        </div>
        <div className="responsive-table-wrap">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-left dark:border-slate-700 dark:bg-slate-800/50">
                <th className="px-3 py-2.5 sm:px-4 font-medium text-slate-600 dark:text-slate-300">Date & time</th>
                <th className="px-3 py-2.5 sm:px-4 font-medium text-slate-600 dark:text-slate-300">Freelancer</th>
              </tr>
            </thead>
            <tbody>
              {recentReports.map((r) => (
                <tr key={r.id} className="border-b border-slate-100 last:border-0 dark:border-slate-700">
                  <td className="px-3 py-2.5 sm:px-4 text-slate-800 dark:text-slate-200 whitespace-nowrap">
                    {formatReportDateTime(r.date)}
                  </td>
                  <td className="px-3 py-2.5 sm:px-4 text-slate-800 dark:text-slate-200 min-w-[120px]">
                    {r.user.name || r.user.username}
                  </td>
                </tr>
              ))}
              {recentReports.length === 0 && (
                <tr>
                  <td colSpan={2} className="px-3 py-8 sm:px-4 text-center text-slate-500 dark:text-slate-400">
                    No reports yet.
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
