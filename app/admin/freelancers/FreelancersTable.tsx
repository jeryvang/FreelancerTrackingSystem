"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

type User = {
  id: string;
  username: string;
  name: string | null;
  createdAt: Date | string;
};

export function FreelancersTable({ users }: { users: User[] }) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  async function handleUpdate(id: string) {
    const res = await fetch(`/api/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: editName || null }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      toast.error(typeof data.error === "string" ? data.error : "Update failed.");
      return;
    }
    toast.success("Updated.");
    setEditingId(null);
    setEditName("");
    router.refresh();
  }

  async function handleDelete(id: string, username: string) {
    if (!confirm(`Delete freelancer "${username}"? This cannot be undone.`)) return;
    const res = await fetch(`/api/users/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      toast.error(typeof data.error === "string" ? data.error : "Delete failed.");
      return;
    }
    toast.success("Freelancer removed.");
    router.refresh();
  }

  function startEdit(u: User) {
    setEditingId(u.id);
    setEditName(u.name ?? "");
  }

  return (
    <div className="responsive-table-wrap">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50 text-left dark:border-slate-700 dark:bg-slate-800/50">
            <th className="px-3 py-2 sm:px-4 sm:py-3 font-medium text-slate-600 dark:text-slate-300">Username</th>
            <th className="px-3 py-2 sm:px-4 sm:py-3 font-medium text-slate-600 dark:text-slate-300">Name</th>
            <th className="px-3 py-2 sm:px-4 sm:py-3 font-medium text-slate-600 dark:text-slate-300">Joined</th>
            <th className="px-3 py-2 sm:px-4 sm:py-3 font-medium text-slate-600 dark:text-slate-300">Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id} className="border-b border-slate-100 last:border-0 dark:border-slate-700">
              <td className="px-3 py-2 sm:px-4 sm:py-3 text-slate-800 dark:text-slate-200 min-w-[120px]">{u.username}</td>
              <td className="px-3 py-2 sm:px-4 sm:py-3 text-slate-800 dark:text-slate-200">
                {editingId === u.id ? (
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleUpdate(u.id)}
                    className="w-full max-w-[180px] rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-slate-800 dark:border-slate-600 dark:bg-[#1e2433] dark:text-slate-200"
                    autoFocus
                  />
                ) : (
                  u.name ?? "—"
                )}
              </td>
              <td className="px-3 py-2 sm:px-4 sm:py-3 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                {new Date(u.createdAt).toLocaleDateString()}
              </td>
              <td className="px-3 py-2 sm:px-4 sm:py-3">
                {editingId === u.id ? (
                  <span className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => handleUpdate(u.id)}
                      className="rounded-lg px-2 py-1 text-xs font-medium text-green-700 hover:bg-green-100 dark:text-green-400 dark:hover:bg-green-900/30"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => { setEditingId(null); setEditName(""); }}
                      className="rounded px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-700"
                    >
                      Cancel
                    </button>
                  </span>
                ) : (
                  <span className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => startEdit(u)}
                      className="rounded-lg px-2 py-1 text-xs font-medium text-violet-600 hover:bg-violet-100 dark:text-violet-400 dark:hover:bg-violet-900/30"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(u.id, u.username)}
                      className="rounded-lg px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-100 dark:text-red-400 dark:hover:bg-red-900/30"
                    >
                      Delete
                    </button>
                  </span>
                )}
              </td>
            </tr>
          ))}
          {users.length === 0 && (
            <tr>
              <td colSpan={4} className="px-3 py-8 sm:px-4 text-center text-slate-500 dark:text-slate-400">
                No freelancers yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
