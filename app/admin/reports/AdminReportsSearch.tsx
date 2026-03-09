"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export function AdminReportsSearch() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [input, setInput] = useState(searchParams.get("search") ?? "");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    const q = input.trim();
    if (q) {
      params.set("search", q);
    } else {
      params.delete("search");
    }
    router.push(`/admin/reports?${params.toString()}`);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-1 min-w-0 gap-2 sm:min-w-[200px]">
      <input
        type="text"
        placeholder="Search freelancer..."
        value={input}
        onChange={(e) => setInput(e.target.value)}
        className="min-h-[42px] flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-800 placeholder:text-slate-400 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 sm:min-h-0"
      />
      <button
        type="submit"
        className="rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-500 dark:bg-violet-500 dark:hover:bg-violet-400"
      >
        Search
      </button>
    </form>
  );
}
