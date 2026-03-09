import { z } from "zod";

const username = z
  .string()
  .min(3, "Username must be at least 3 characters")
  .max(32, "Username must be at most 32 characters")
  .regex(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers, and underscores")
  .transform((s) => s.toLowerCase().trim());

const password = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(128, "Password too long");

export const loginSchema = z.object({ username, password });

export const registerSchema = z.object({
  username,
  password,
  name: z.string().max(100).optional(),
});

export const reportSchema = z.object({
  date: z.string().refine((s) => !Number.isNaN(Date.parse(s)), "Invalid date and time"),
  notes: z.string().max(2000).optional(),
  jobUrl: z.string().min(1, "Job URL is required").url("Enter a valid job URL"),
  jobBudget: z.string().min(1, "Job budget is required").max(200),
  jobDescription: z.string().max(5000).optional(),
});

export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png"] as const;
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

export function validateImageFile(file: File): { ok: true } | { ok: false; error: string } {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_TYPES)[number])) {
    return { ok: false, error: "Only JPG, JPEG and PNG images are allowed." };
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return { ok: false, error: "Image must be 5MB or smaller." };
  }
  return { ok: true };
}
