import { prisma } from "@/lib/db";
import { FreelancersTable } from "./FreelancersTable";

export default async function AdminFreelancersPage() {
  const users = await prisma.user.findMany({
    where: { role: "freelancer" },
    select: {
      id: true,
      username: true,
      name: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-800 dark:text-white sm:text-3xl">
          Manage Freelancers
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          View and manage freelancer accounts.
        </p>
      </div>
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden dark:border-slate-700 dark:bg-[#1e2433]">
        <FreelancersTable users={users} />
      </div>
    </div>
  );
}
