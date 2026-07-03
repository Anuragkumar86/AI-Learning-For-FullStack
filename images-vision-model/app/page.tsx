
"use client";

import { useState } from "react";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [analysis, setAnalysis] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!file) {
      setAnalysis("Please choose an image first.");
      return;
    }

    const formData = new FormData();
    formData.append("image", file);

    setLoading(true);
    setAnalysis("");

    try {
      const res = await fetch("/api/analyze-image", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Something went wrong");
      }

      setAnalysis(data.analysis);
    } catch (err) {
      setAnalysis(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: 720, margin: "40px auto", padding: 20 }}>
      <h1>Image Analyzer</h1>
      <p>Upload an image and ask Gemini to explain what it sees.</p>

      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 16 }}>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />

        <button type="submit" disabled={loading}>
          {loading ? "Analyzing..." : "Analyze Image"}
        </button>
      </form>

      {analysis && (
        <section style={{ marginTop: 24, whiteSpace: "pre-wrap" }}>
          <h2>Result</h2>
          <p>{analysis}</p>
        </section>
      )}
    </main>
  );
}