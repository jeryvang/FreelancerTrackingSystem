import { writeFile, mkdir } from "fs/promises";
import path from "path";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

export async function saveUploadedFile(
  file: File
): Promise<{ path: string; error?: string }> {
  const ext = path.extname(file.name) || ".jpg";
  const safeExt = [".jpg", ".jpeg", ".png"].includes(ext.toLowerCase()) ? ext : ".jpg";
  const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}${safeExt}`;
  const relativePath = `/uploads/${uniqueName}`;
  const absolutePath = path.join(UPLOAD_DIR, uniqueName);

  await mkdir(UPLOAD_DIR, { recursive: true });
  const bytes = await file.arrayBuffer();
  await writeFile(absolutePath, Buffer.from(bytes));
  return { path: relativePath };
}
