"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

const ALLOWED_TYPES = "image/jpeg,image/jpg,image/png";
const MAX_SIZE_MB = 5;
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;

type AddReportFormProps = {
  onSuccess?: () => void;
  onCancel?: () => void;
};

export function AddReportForm({ onSuccess, onCancel }: AddReportFormProps) {
  const [dateTime, setDateTime] = useState(() =>
    new Date().toISOString().slice(0, 16)
  );
  const [notes, setNotes] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    setError("");
    const file = e.target.files?.[0];
    if (!file) {
      setImage(null);
      return;
    }
    const allowed = ["image/jpeg", "image/jpg", "image/png"];
    if (!allowed.includes(file.type)) {
      const msg = "Only JPG, JPEG and PNG images are allowed.";
      setError(msg);
      toast.error(msg);
      setImage(null);
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      const msg = `Image must be ${MAX_SIZE_MB}MB or smaller.`;
      setError(msg);
      toast.error(msg);
      setImage(null);
      return;
    }
    setImage(file);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    if (!image || image.size === 0) {
      const msg = "Message screenshot is required.";
      setError(msg);
      toast.error(msg);
      setSubmitting(false);
      return;
    }

    const formData = new FormData();
    formData.set("date", dateTime);
    if (notes.trim()) formData.set("notes", notes.trim());
    formData.set("image", image);

    const res = await fetch("/api/reports", {
      method: "POST",
      body: formData,
    });
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      const msg =
        (typeof data.error === "string" ? data.error : null) ??
        data.error?.date?.[0] ??
        "Failed to save report.";
      setError(msg);
      toast.error(msg);
      setSubmitting(false);
      return;
    }

    toast.success("Report saved.");
    if (onSuccess) onSuccess();
    router.push("/freelancer/reports");
    router.refresh();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-md space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-[#1e2433] sm:p-6"
    >
      <div>
        <label htmlFor="dateTime" className="mb-1 block text-sm text-slate-600 dark:text-slate-300">
          Date & time (when you received the message) *
        </label>
        <input
          id="dateTime"
          type="datetime-local"
          value={dateTime}
          onChange={(e) => setDateTime(e.target.value)}
          required
          className="w-full min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-800 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 sm:min-h-0"
        />
      </div>
      <div>
        <label htmlFor="image" className="mb-1 block text-sm text-slate-600 dark:text-slate-300">
          Message screenshot *
        </label>
        <input
          id="image"
          type="file"
          accept={ALLOWED_TYPES}
          onChange={onFileChange}
          required
          className="w-full text-sm text-slate-600 dark:text-slate-400 file:mr-2 file:rounded-lg file:border-0 file:bg-slate-200 file:px-3 file:py-2 file:text-slate-800 dark:file:bg-slate-600 dark:file:text-slate-100"
        />
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">JPG, JPEG or PNG. Max 5MB. Required.</p>
      </div>
      <div>
        <label htmlFor="notes" className="mb-1 block text-sm text-slate-600 dark:text-slate-300">
          Notes (optional)
        </label>
        <textarea
          id="notes"
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          maxLength={2000}
          className="w-full min-h-[88px] rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-800 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 sm:min-h-0"
        />
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex flex-col-reverse gap-3 sm:flex-row">
        <button
          type="submit"
          disabled={submitting}
          className="min-h-[44px] w-full rounded-lg bg-violet-600 px-4 py-2.5 font-medium text-white hover:bg-violet-500 disabled:opacity-50 dark:bg-violet-500 dark:hover:bg-violet-400 sm:w-auto sm:min-h-0"
        >
          {submitting ? "Saving…" : "Save report"}
        </button>
        <button
          type="button"
          onClick={() => (onCancel ? onCancel() : router.push("/freelancer/dashboard"))}
          className="min-h-[44px] w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700 sm:w-auto sm:min-h-0"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
