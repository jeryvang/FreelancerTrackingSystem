"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AddReportForm } from "./new/AddReportForm";

export function ReportsToolbar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [addOpen, setAddOpen] = useState(false);
  const [searchInput, setSearchInput] = useState(searchParams.get("search") ?? "");

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    if (searchInput.trim()) {
      params.set("search", searchInput.trim());
      params.set("page", "1");
    } else {
      params.delete("search");
      params.delete("page");
    }
    router.push(`/freelancer/reports?${params.toString()}`);
  }

  function onReportSuccess() {
    setAddOpen(false);
    router.refresh();
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-500 dark:bg-violet-500 dark:hover:bg-violet-400"
        >
          Add
        </button>
        <form onSubmit={handleSearch} className="flex flex-1 min-w-0 gap-2 sm:min-w-[200px]">
          <input
            type="text"
            placeholder="Search..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="min-h-[42px] flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-800 placeholder:text-slate-400 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 sm:min-h-0"
          />
          <button
            type="submit"
            className="rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-500 dark:bg-violet-500 dark:hover:bg-violet-400"
          >
            Search
          </button>
        </form>
      </div>

      {addOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-report-title"
        >
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setAddOpen(false)}
            aria-hidden
          />
          <div className="relative w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-700 dark:bg-[#1e2433] sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 id="add-report-title" className="text-lg font-semibold text-slate-800 dark:text-white">
                Add report
              </h2>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-slate-300"
                aria-label="Close"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <AddReportForm onSuccess={onReportSuccess} onCancel={() => setAddOpen(false)} />
          </div>
        </div>
      )}
    </>
  );
}
