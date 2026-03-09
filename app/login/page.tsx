"use client";

import { useState, Suspense } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AuthLogo } from "@/components/AuthLogo";

function LoginForm() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();
  const searchParams = useSearchParams();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await signIn("credentials", {
      username: username.trim().toLowerCase(),
      password,
      redirect: false,
    });
    if (res?.error) {
      setError("Invalid username or password.");
      toast.error("Invalid username or password.");
      return;
    }
    toast.success("Signed in.");
    router.push(searchParams.get("callbackUrl") ?? "/");
    router.refresh();
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 py-8 sm:py-12">
      <div className="absolute right-4 top-4 sm:right-6 sm:top-6">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-sm">
        <AuthLogo />
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-[#1e2433] sm:p-6">
          <h1 className="mb-4 text-xl font-semibold text-slate-800 dark:text-slate-100 sm:text-2xl">Sign in</h1>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label htmlFor="username" className="mb-1 block text-sm text-slate-600 dark:text-slate-300">
            Username
          </label>
          <input
            id="username"
            type="text"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            className="w-full min-h-[44px] rounded-lg border border-slate-300 px-3 py-2.5 text-slate-800 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100 sm:min-h-0"
          />
        </div>
        <div>
          <label htmlFor="password" className="mb-1 block text-sm text-slate-600 dark:text-slate-300">
            Password
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full min-h-[44px] rounded-lg border border-slate-300 px-3 py-2.5 text-slate-800 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100 sm:min-h-0"
          />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          className="min-h-[44px] w-full rounded-lg bg-violet-600 px-4 py-2.5 font-medium text-white hover:bg-violet-500 dark:bg-violet-500 dark:hover:bg-violet-400 sm:w-auto sm:min-h-0"
        >
          Sign in
        </button>
      </form>
          <p className="mt-4 text-center text-sm text-slate-500 dark:text-slate-400">
            No account? <Link href="/register" className="text-blue-600 hover:underline dark:text-blue-400">Register</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-sm p-6 text-center text-slate-500">Loading…</div>}>
      <LoginForm />
    </Suspense>
  );
}
