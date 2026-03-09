import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { LayoutShell } from "./LayoutShell";

export async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: string } | undefined)?.role;
  const username = (session?.user as { username?: string } | undefined)?.username ?? null;

  const navItems: { href: string; label: string }[] = [];
  if (role === "admin") {
    navItems.push(
      { href: "/admin/dashboard", label: "Dashboard" },
      { href: "/admin/freelancers", label: "Freelancers" },
      { href: "/admin/reports", label: "All Reports" }
    );
  }
  if (role === "freelancer") {
    navItems.push(
      { href: "/freelancer/dashboard", label: "Dashboard" },
      { href: "/freelancer/reports", label: "Reports" }
    );
  }

  return (
    <LayoutShell username={username} navItems={navItems}>
      {children}
    </LayoutShell>
  );
}
