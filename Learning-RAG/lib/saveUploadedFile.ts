// src/lib/saveUploadedFile.ts
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

export async function saveUploadedFile(
  file: Express.Multer.File,
  uploadDir = "tmp/uploads"
): Promise<string> {
  await mkdir(uploadDir, { recursive: true });

  const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
  const uniqueName = `${Date.now()}-${safeName}`;
  const filePath = path.join(uploadDir, uniqueName);

  await writeFile(filePath, file.buffer);

  return filePath;
}