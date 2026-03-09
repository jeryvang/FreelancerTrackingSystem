import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { createClient } from "@supabase/supabase-js";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");
const STORAGE_BUCKET = "report-screenshots";

/**
 * Save uploaded file. On Vercel (or when Supabase env is set), uploads to Supabase Storage.
 * Otherwise writes to public/uploads for local dev.
 */
export async function saveUploadedFile(
  file: File
): Promise<{ path: string; error?: string }> {
  const ext = path.extname(file.name) || ".jpg";
  const safeExt = [".jpg", ".jpeg", ".png"].includes(ext.toLowerCase()) ? ext : ".jpg";
  const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}${safeExt}`;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const useStorage = process.env.VERCEL === "1" || (supabaseUrl && supabaseKey);

  if (useStorage && supabaseUrl && supabaseKey) {
    const supabase = createClient(supabaseUrl, supabaseKey);
    const bytes = await file.arrayBuffer();
    const { data, error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(uniqueName, bytes, {
        contentType: file.type || "image/jpeg",
        upsert: false,
      });
    if (error) {
      throw new Error(
        `Storage upload failed: ${error.message}. Create a Storage bucket named "${STORAGE_BUCKET}" in Supabase and set it to Public, or add an upload policy.`
      );
    }
    const { data: urlData } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(data.path);
    return { path: urlData.publicUrl };
  }

  const relativePath = `/uploads/${uniqueName}`;
  const absolutePath = path.join(UPLOAD_DIR, uniqueName);
  await mkdir(UPLOAD_DIR, { recursive: true });
  const bytes = await file.arrayBuffer();
  await writeFile(absolutePath, Buffer.from(bytes));
  return { path: relativePath };
}
