"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

const PAGE_SIZES = [5, 10, 20, 50] as const;

export function ReportsPagination({
  total,
  currentPage,
  pageSize,
  basePath = "/freelancer/reports",
}: {
  total: number;
  currentPage: number;
  pageSize: number;
  basePath?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.max(1, Math.min(currentPage, totalPages));

  function buildUrl(nextPage: number, limit?: number) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(nextPage));
    if (limit != null) params.set("limit", String(limit));
    else params.set("limit", String(pageSize));
    return `${basePath}?${params.toString()}`;
  }

  function handlePerPageChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const limit = Number(e.target.value);
    if (!PAGE_SIZES.includes(limit as (typeof PAGE_SIZES)[number])) return;
    const params = new URLSearchParams(searchParams.toString());
    params.set("limit", String(limit));
    params.set("page", "1");
    router.push(`${basePath}?${params.toString()}`);
  }

  return (
    <div className="flex flex-wrap items-center justify-end gap-3">
      <div className="flex items-center gap-2">
        <label htmlFor="reports-per-page" className="text-sm text-slate-600 dark:text-slate-400 whitespace-nowrap">
          Show
        </label>
        <select
          id="reports-per-page"
          value={pageSize}
          onChange={handlePerPageChange}
          className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-800 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
          aria-label="Items per page"
        >
          {PAGE_SIZES.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </div>
      <div className="flex items-center gap-2">
        <Link
          href={page <= 1 ? "#" : buildUrl(page - 1)}
          className={`rounded border px-3 py-1.5 text-sm font-medium transition-colors ${
            page <= 1
              ? "cursor-not-allowed border-slate-200 text-slate-400 dark:border-slate-700 dark:text-slate-500"
              : "border-slate-300 text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
          }`}
          aria-disabled={page <= 1}
          onClick={(e) => page <= 1 && e.preventDefault()}
        >
          Previous
        </Link>
        <span className="text-sm text-slate-600 dark:text-slate-400 whitespace-nowrap">
          Page {page} of {totalPages} ({total} total)
        </span>
        <Link
          href={page >= totalPages ? "#" : buildUrl(page + 1)}
          className={`rounded border px-3 py-1.5 text-sm font-medium transition-colors ${
            page >= totalPages
              ? "cursor-not-allowed border-slate-200 text-slate-400 dark:border-slate-700 dark:text-slate-500"
              : "border-slate-300 text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
          }`}
          aria-disabled={page >= totalPages}
          onClick={(e) => page >= totalPages && e.preventDefault()}
        >
          Next
        </Link>
      </div>
    </div>
  );
}
