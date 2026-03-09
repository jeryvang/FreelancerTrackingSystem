"use client";

import { signOut } from "next-auth/react";

export function SignOutLink() {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/login" })}
      className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 text-sm"
    >
      Sign out
    </button>
  );
}
