// src/controllers/uploadController.ts
import { Request, Response } from "express";
import { indexDocument } from "../services/indexDocument";
import { saveUploadedFile } from "../lib/saveUploadedFile";
import fs from "node:fs/promises";

export async function uploadDocumentController(req: Request, res: Response) {
  let tempPath: string | null = null;

  try {
    const file = req.file;
    const userId = Number(req.body.userId ?? 1);

    if (!file) {
      return res.status(400).json({ error: "File is required" });
    }

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({ error: "userId must be a positive integer" });
    }

    tempPath = await saveUploadedFile(file);

    const document = await indexDocument({
      userId,
      filename: file.originalname,
      filePath: tempPath,
      onProgress: (progress) => {
        console.log(
          `Processing chunk ${progress.processedChunks}/${progress.totalChunks} | Batch ${progress.currentBatch}/${progress.totalBatches}`
        );
      },
    });

    return res.status(201).json({
      success: true,
      document,
    });
  } catch (error) {
    console.error("Upload failed:", error);
    return res.status(500).json({
      error: "Failed to upload and index file",
    });
  } finally {
    if (tempPath) {
      await fs.unlink(tempPath).catch(() => {});
    }
  }
}