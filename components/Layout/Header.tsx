"use client";

import Link from "next/link";
import { signOut } from "next-auth/react";
import { ThemeToggle } from "@/components/ThemeToggle";

function LogoIcon({ className }: { className?: string }) {
  return (
    <span
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-600 text-white ${className ?? ""}`}
      aria-hidden
    >
      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
      </svg>
    </span>
  );
}

export function Header({
  username,
  navItems,
  onMobileMenuClick,
}: {
  username?: string | null;
  navItems: { href: string; label: string }[];
  onMobileMenuClick?: () => void;
}) {
  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 dark:border-slate-800 dark:bg-[#151a28] sm:px-6">
      <div className="flex items-center gap-3">
        {navItems.length > 0 && (
          <button
            type="button"
            onClick={onMobileMenuClick}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10 md:hidden"
            aria-label="Open menu"
          >
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        )}
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 dark:focus:ring-offset-[var(--sidebar)] rounded-lg"
        >
          <LogoIcon />
          <span className="font-semibold text-slate-800 dark:text-white">Freelancer Tracker</span>
        </Link>
      </div>
      <div className="flex items-center gap-3">
        <ThemeToggle />
        {username ? (
          <>
            <span className="max-w-[160px] truncate text-sm text-slate-600 dark:text-slate-200" title={username}>
              {username}
            </span>
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="rounded-lg border border-slate-300 bg-slate-100 px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-200 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100 dark:hover:bg-slate-600"
            >
              Logout
            </button>
          </>
        ) : (
          <div className="flex items-center gap-2 text-sm">
            <Link
              href="/login"
              className="rounded-lg px-3 py-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10"
            >
              Login
            </Link>
            <Link
              href="/register"
              className="rounded-lg bg-violet-600 px-3 py-2 font-medium text-white hover:bg-violet-500 dark:bg-violet-500 dark:hover:bg-violet-400"
            >
              Register
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
