// src/app.ts
import express from "express";
import cors from "cors";
import uploadRoute from "../routes/uploadRoutes";

import chatRoute from "../routes/chatRoute";


const app = express();

// Middleware to parse JSON bodies
app.use(express.json());

// Middleware to allow frontend requests later
app.use(cors());

// Health check route
app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

// Main API route
app.use("/api", uploadRoute);
app.use("/api", chatRoute);

export default app;