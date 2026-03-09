import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatReportDateTime } from "@/lib/format";
import { ReportsToolbar } from "./ReportsToolbar";
import { ReportsPagination } from "./ReportsPagination";
import { Suspense } from "react";

const PAGE_SIZES = [5, 10, 20, 50] as const;
const DEFAULT_PAGE_SIZE = 10;

function parseLimit(value: string | undefined): number {
  const n = parseInt(value ?? "", 10);
  return PAGE_SIZES.includes(n as (typeof PAGE_SIZES)[number]) ? n : DEFAULT_PAGE_SIZE;
}

export default async function FreelancerReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; page?: string; limit?: string }>;
}) {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return null;

  const params = await searchParams;
  const search = (params.search ?? "").trim();
  const page = Math.max(1, parseInt(params.page ?? "1", 10) || 1);
  const limit = parseLimit(params.limit);

  const where: { userId: string; OR?: Array<{ notes?: { contains: string }; jobDescription?: { contains: string } }> } = { userId };
  if (search) {
    where.OR = [
      { notes: { contains: search } },
      { jobDescription: { contains: search } },
    ];
  }

  const [total, reports] = await Promise.all([
    prisma.report.count({ where }),
    prisma.report.findMany({
      where,
      orderBy: { date: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-800 dark:text-white sm:text-3xl">Reports</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Add a message screenshot and view your report history.
          </p>
        </div>
        <Suspense fallback={<div className="h-10 w-48 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-700" />}>
          <ReportsToolbar />
        </Suspense>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden dark:border-slate-700 dark:bg-[#1e2433]">
        <div className="flex flex-col gap-3 border-b border-slate-200 bg-slate-50/50 px-4 py-3 dark:border-slate-700 dark:bg-slate-800/30 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-sm font-medium text-slate-600 dark:text-slate-300">Reports table</span>
          {total > 0 && (
            <Suspense fallback={<div className="h-9 w-64 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />}>
              <ReportsPagination total={total} currentPage={page} pageSize={limit} />
            </Suspense>
          )}
        </div>
        <div className="responsive-table-wrap">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-left dark:border-slate-700 dark:bg-slate-800/50">
                <th className="px-3 py-2.5 sm:px-4 sm:py-3 font-medium text-slate-600 dark:text-slate-300">Date & time</th>
                <th className="px-3 py-2.5 sm:px-4 sm:py-3 font-medium text-slate-600 dark:text-slate-300">Image</th>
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
                  <td className="max-w-[180px] sm:max-w-xs truncate px-3 py-2.5 sm:px-4 sm:py-3 text-slate-600 dark:text-slate-400">{r.notes ?? "—"}</td>
                </tr>
              ))}
              {reports.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-3 py-8 sm:px-4 text-center text-slate-500 dark:text-slate-400">
                    {search ? "No reports match your search." : "No reports yet. Click Add to create one."}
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
