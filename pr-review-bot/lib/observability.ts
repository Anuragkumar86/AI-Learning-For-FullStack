import { NodeSDK } from "@opentelemetry/sdk-node";
import { LangfuseSpanProcessor } from "@langfuse/otel";

const publicKey = process.env.LANGFUSE_PUBLIC_KEY;
const secretKey = process.env.LANGFUSE_SECRET_KEY;

if (!publicKey || !secretKey) {
  throw new Error("Missing LANGFUSE_PUBLIC_KEY or LANGFUSE_SECRET_KEY in .env.local");
}

export const langfuseSpanProcessor = new LangfuseSpanProcessor({
  publicKey,
  secretKey,
  baseUrl: process.env.LANGFUSE_BASE_URL ?? "https://cloud.langfuse.com",
  environment:
    process.env.LANGFUSE_TRACING_ENVIRONMENT ??
    process.env.NODE_ENV ??
    "development",
});

export const langfuseSdk = new NodeSDK({
  spanProcessors: [langfuseSpanProcessor],
});

export async function flushLangfuse() {
  await langfuseSpanProcessor.forceFlush();
}