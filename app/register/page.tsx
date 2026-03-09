"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AuthLogo } from "@/components/AuthLogo";

export default function RegisterPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: username.trim().toLowerCase(),
        password,
        name: name.trim() || undefined,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = typeof data.error === "string" ? data.error : "Registration failed.";
      const errMsg = Array.isArray(data.error?.username) ? data.error.username[0] : msg;
      setError(errMsg);
      toast.error(errMsg);
      return;
    }
    toast.success("Account created. Sign in to continue.");
    router.push("/login");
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
          <h1 className="mb-4 text-xl font-semibold text-slate-800 dark:text-slate-100 sm:text-2xl">Register</h1>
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
              minLength={3}
              maxLength={32}
              pattern="[a-zA-Z0-9_]+"
              title="Letters, numbers, and underscores only"
              className="w-full min-h-[44px] rounded-lg border border-slate-300 px-3 py-2.5 text-slate-800 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100 sm:min-h-0"
            />
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">3–32 characters, letters, numbers, underscores only</p>
          </div>
          <div>
            <label htmlFor="password" className="mb-1 block text-sm text-slate-600 dark:text-slate-300">
              Password (min 8 characters)
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              className="w-full min-h-[44px] rounded-lg border border-slate-300 px-3 py-2.5 text-slate-800 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100 sm:min-h-0"
            />
          </div>
          <div>
            <label htmlFor="name" className="mb-1 block text-sm text-slate-600 dark:text-slate-300">
              Name (optional)
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full min-h-[44px] rounded-lg border border-slate-300 px-3 py-2.5 text-slate-800 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100 sm:min-h-0"
            />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button
            type="submit"
            className="min-h-[44px] w-full rounded-lg bg-violet-600 px-4 py-2.5 font-medium text-white hover:bg-violet-500 dark:bg-violet-500 dark:hover:bg-violet-400 sm:w-auto sm:min-h-0"
          >
            Register
          </button>
        </form>
          <p className="mt-4 text-center text-sm text-slate-500 dark:text-slate-400">
            Already have an account? <Link href="/login" className="text-blue-600 hover:underline dark:text-blue-400">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
