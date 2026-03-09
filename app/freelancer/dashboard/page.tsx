import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatReportDateTime } from "@/lib/format";
import Link from "next/link";
import { ReportsChart } from "@/components/ReportsChart";

function getTodayBounds() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

export default async function FreelancerDashboardPage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  const username = (session?.user as { username?: string } | undefined)?.username ?? "there";
  if (!userId) return null;

  const { start: todayStart, end: todayEnd } = getTodayBounds();
  const chartStart = new Date();
  chartStart.setMonth(chartStart.getMonth() - 5);
  chartStart.setDate(1);
  chartStart.setHours(0, 0, 0, 0);

  const [totalReports, recentReports, reportsForChart, todayCounts, allFreelancers] = await Promise.all([
    prisma.report.count({ where: { userId } }),
    prisma.report.findMany({
      where: { userId },
      take: 5,
      orderBy: { date: "desc" },
    }),
    prisma.report.findMany({
      where: { userId, date: { gte: chartStart } },
      select: { date: true },
    }),
    prisma.report.groupBy({
      by: ["userId"],
      where: { date: { gte: todayStart, lte: todayEnd } },
      _count: { id: true },
    }),
    prisma.user.findMany({
      where: { role: "freelancer" },
      select: { id: true, username: true, name: true },
    }),
  ]);

  const countByUser: Record<string, number> = {};
  todayCounts.forEach((r) => {
    countByUser[r.userId] = r._count.id;
  });
  const withCount = allFreelancers
    .map((u) => ({ ...u, count: countByUser[u.id] ?? 0 }))
    .sort((a, b) => b.count - a.count);
  const top3Today = withCount.slice(0, 3);
  const bottom3Today = withCount.slice(-3).reverse();

  const monthCount: Record<string, number> = {};
  for (let i = 0; i < 6; i++) {
    const d = new Date();
    d.setMonth(d.getMonth() - (5 - i));
    const key = d.toLocaleDateString("en-US", { month: "short" });
    monthCount[key] = 0;
  }
  reportsForChart.forEach((r) => {
    const key = new Date(r.date).toLocaleDateString("en-US", { month: "short" });
    if (key in monthCount) monthCount[key]++;
  });
  const chartData = Object.entries(monthCount).map(([month, reports]) => ({ month, reports }));

  return (
    <div className="space-y-6 sm:space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-slate-800 dark:text-white sm:text-3xl">
          Welcome back, {username}!
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Your report dashboard. Add and track reports here.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-[#1e2433]">
          <p className="text-sm text-slate-500 dark:text-slate-400">Your reports</p>
          <p className="mt-1 text-2xl font-semibold text-slate-800 dark:text-white sm:text-3xl">{totalReports}</p>
        </div>
        <div className="flex items-center rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-[#1e2433]">
          <Link
            href="/freelancer/reports"
            className="flex w-full items-center justify-center rounded-lg bg-violet-600 px-4 py-2.5 font-medium text-white hover:bg-violet-500 dark:bg-violet-500 dark:hover:bg-violet-400 sm:w-auto"
          >
            Reports
          </Link>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-[#1e2433]">
          <h2 className="text-sm font-medium text-slate-700 dark:text-slate-300">Top 3 today</h2>
          <ul className="mt-3 space-y-2">
            {top3Today.length === 0 ? (
              <li className="text-sm text-slate-500 dark:text-slate-400">No reports today yet.</li>
            ) : (
              top3Today.map((u, i) => (
                <li key={u.id} className="flex items-center justify-between gap-2 text-sm">
                  <span className="text-slate-800 dark:text-slate-200">
                    {i + 1}. {u.name || u.username}
                    {u.id === userId && <span className="ml-1 text-slate-500 dark:text-slate-400">(you)</span>}
                  </span>
                  <span className="font-medium text-slate-600 dark:text-slate-300">{u.count} reports</span>
                </li>
              ))
            )}
          </ul>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-[#1e2433]">
          <h2 className="text-sm font-medium text-slate-700 dark:text-slate-300">Bottom 3 today</h2>
          <ul className="mt-3 space-y-2">
            {bottom3Today.length === 0 ? (
              <li className="text-sm text-slate-500 dark:text-slate-400">No other members today.</li>
            ) : (
              bottom3Today.map((u, i) => (
                <li key={u.id} className="flex items-center justify-between gap-2 text-sm">
                  <span className="text-slate-800 dark:text-slate-200">
                    {u.name || u.username}
                    {u.id === userId && <span className="ml-1 text-slate-500 dark:text-slate-400">(you)</span>}
                  </span>
                  <span className="font-medium text-slate-600 dark:text-slate-300">{u.count} reports</span>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
      {chartData.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-[#1e2433]">
          <p className="mb-4 text-sm font-medium text-slate-700 dark:text-slate-300">Your reports</p>
          <ReportsChart data={chartData} />
        </div>
      )}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-[#1e2433] overflow-hidden">
        <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 dark:border-slate-700">
          <h2 className="font-medium text-slate-800 dark:text-white text-sm sm:text-base">Recent reports</h2>
          <Link
            href="/freelancer/reports"
            className="text-sm font-medium text-violet-600 hover:text-violet-500 dark:text-violet-400 dark:hover:text-violet-300 shrink-0"
          >
            View history
          </Link>
        </div>
        <div className="responsive-table-wrap">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-left dark:border-slate-700 dark:bg-slate-800/50">
                <th className="px-3 py-2.5 sm:px-4 font-medium text-slate-600 dark:text-slate-300">Date & time</th>
                <th className="px-3 py-2.5 sm:px-4 font-medium text-slate-600 dark:text-slate-300">Notes</th>
              </tr>
            </thead>
            <tbody>
              {recentReports.map((r) => (
                <tr key={r.id} className="border-b border-slate-100 last:border-0 dark:border-slate-700">
                  <td className="px-3 py-2.5 sm:px-4 text-slate-800 dark:text-slate-200 whitespace-nowrap">
                    {formatReportDateTime(r.date)}
                  </td>
                  <td className="max-w-[180px] sm:max-w-xs truncate px-3 py-2.5 sm:px-4 text-slate-600 dark:text-slate-400">{r.notes ?? "—"}</td>
                </tr>
              ))}
              {recentReports.length === 0 && (
                <tr>
                  <td colSpan={2} className="px-3 py-8 sm:px-4 text-center text-slate-500 dark:text-slate-400">
                    No reports yet. Add your first report.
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
