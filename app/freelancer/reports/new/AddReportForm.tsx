"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

const ALLOWED_TYPES = "image/jpeg,image/jpg,image/png";
const ALLOWED_TYPES_LIST = ["image/jpeg", "image/jpg", "image/png"];
const MAX_SIZE_MB = 5;
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;

type AddReportFormProps = {
  onSuccess?: () => void;
  onCancel?: () => void;
};

function validateImage(file: File): string | null {
  if (!ALLOWED_TYPES_LIST.includes(file.type)) {
    return "Only JPG, JPEG and PNG images are allowed.";
  }
  if (file.size > MAX_SIZE_BYTES) {
    return `Image must be ${MAX_SIZE_MB}MB or smaller.`;
  }
  return null;
}

export function AddReportForm({ onSuccess, onCancel }: AddReportFormProps) {
  const [dateTime, setDateTime] = useState(() =>
    new Date().toISOString().slice(0, 16)
  );
  const [notes, setNotes] = useState("");
  const [jobUrl, setJobUrl] = useState("");
  const [jobBudget, setJobBudget] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  function setImageOrError(file: File | null) {
    setError("");
    if (!file) {
      setImage(null);
      return;
    }
    const err = validateImage(file);
    if (err) {
      setError(err);
      toast.error(err);
      setImage(null);
      return;
    }
    setImage(file);
  }

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    setImageOrError(file ?? null);
  }

  function onPaste(e: React.ClipboardEvent) {
    const item = e.clipboardData?.items?.[0];
    if (!item || item.kind !== "file") return;
    const file = item.getAsFile();
    if (!file || !file.type.startsWith("image/")) return;
    e.preventDefault();
    setImageOrError(file);
  }

  function onDragOver(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  }

  function onDragLeave(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    setImageOrError(file);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!jobUrl.trim()) {
      setError("Job URL is required.");
      toast.error("Job URL is required.");
      return;
    }
    try {
      new URL(jobUrl.trim());
    } catch {
      setError("Enter a valid job URL.");
      toast.error("Enter a valid job URL.");
      return;
    }
    if (!jobBudget.trim()) {
      setError("Job budget is required.");
      toast.error("Job budget is required.");
      return;
    }
    if (!image || image.size === 0) {
      const msg = "Message screenshot is required.";
      setError(msg);
      toast.error(msg);
      return;
    }

    setSubmitting(true);
    const formData = new FormData();
    formData.set("date", dateTime);
    if (notes.trim()) formData.set("notes", notes.trim());
    formData.set("jobUrl", jobUrl.trim());
    formData.set("jobBudget", jobBudget.trim());
    if (jobDescription.trim()) formData.set("jobDescription", jobDescription.trim());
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
    router.refresh();
    router.push("/freelancer/reports");
  }

  return (
    <form
      onSubmit={handleSubmit}
      onPaste={onPaste}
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
        <label className="mb-1 block text-sm text-slate-600 dark:text-slate-300">
          Message screenshot *
        </label>
        <div
          role="button"
          tabIndex={0}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") fileInputRef.current?.click();
          }}
          className={`flex min-h-[100px] cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-3 py-4 text-center transition-colors ${
            dragActive
              ? "border-violet-500 bg-violet-50 dark:bg-violet-900/20"
              : "border-slate-300 bg-slate-50 dark:border-slate-600 dark:bg-slate-800/50"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept={ALLOWED_TYPES}
            onChange={onFileChange}
            className="hidden"
            aria-hidden
          />
          {image ? (
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
              {image.name}
            </span>
          ) : (
            <span className="text-sm text-slate-600 dark:text-slate-400">
              Click to choose, paste (Ctrl+V), or drag and drop
            </span>
          )}
        </div>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          JPG, JPEG or PNG. Max 5MB. Required.
        </p>
      </div>

      <div>
        <label htmlFor="jobUrl" className="mb-1 block text-sm text-slate-600 dark:text-slate-300">
          Job URL *
        </label>
        <input
          id="jobUrl"
          type="url"
          value={jobUrl}
          onChange={(e) => setJobUrl(e.target.value)}
          placeholder="https://..."
          required
          className="w-full min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-800 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 sm:min-h-0"
        />
      </div>

      <div>
        <label htmlFor="jobBudget" className="mb-1 block text-sm text-slate-600 dark:text-slate-300">
          Job budget *
        </label>
        <input
          id="jobBudget"
          type="text"
          value={jobBudget}
          onChange={(e) => setJobBudget(e.target.value)}
          placeholder="e.g. $500 or 500 USD"
          required
          maxLength={200}
          className="w-full min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-800 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 sm:min-h-0"
        />
      </div>

      <div>
        <label htmlFor="jobDescription" className="mb-1 block text-sm text-slate-600 dark:text-slate-300">
          Job description (optional)
        </label>
        <textarea
          id="jobDescription"
          rows={3}
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          maxLength={5000}
          className="w-full min-h-[88px] rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-800 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 sm:min-h-0"
        />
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
