import Link from "next/link";

function LogoIcon({ className }: { className?: string }) {
  return (
    <span
      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-600 text-white sm:h-14 sm:w-14 ${className ?? ""}`}
      aria-hidden
    >
      <svg className="h-6 w-6 sm:h-7 sm:w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
      </svg>
    </span>
  );
}

export function AuthLogo() {
  return (
    <Link
      href="/"
      className="mb-6 flex shrink-0 items-center gap-3 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 dark:focus:ring-offset-[#0f1222] rounded-lg"
    >
      <LogoIcon />
      <span className="text-xl font-semibold text-slate-800 dark:text-white sm:text-2xl">
        Freelancer Tracker
      </span>
    </Link>
  );
}
