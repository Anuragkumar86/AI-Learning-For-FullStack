// src/routes/uploadRoute.ts
import { Router } from "express";
import multer from "multer";
import { uploadDocumentController } from "../controllers/uploadController";

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
});

router.post("/upload", upload.single("file"), uploadDocumentController);

export default router;