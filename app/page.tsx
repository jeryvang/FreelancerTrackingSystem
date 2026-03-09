import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Link from "next/link";

export default async function HomePage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect("/login");
  }
  const role = (session.user as { role?: string }).role;
  if (role === "admin") redirect("/admin/dashboard");
  if (role === "freelancer") redirect("/freelancer/dashboard");
  return (
    <div className="flex min-h-screen items-center justify-center">
      <p className="text-slate-600">
        Unknown role. <Link href="/login" className="text-blue-600 underline">Sign in again</Link>.
      </p>
    </div>
  );
}
