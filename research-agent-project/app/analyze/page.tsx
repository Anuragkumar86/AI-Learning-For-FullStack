// File: app/analyze/page.tsx
"use client";

import { useState } from "react";

type AnalysisResponse = {
  ok: boolean;
  url: string;
  extracted: {
    title: string;
    content: string;
  };
  analysis: {
    url: string;
    pageTitle: string;
    siteName?: string;
    summary: string;
    whatThisSiteIs: string;
    targetAudience: string;
    keyPoints: string[];
    sections: {
      heading: string;
      body: string;
    }[];
    warnings?: string[];
  };
};

export default function AnalyzePage() {
  const [url, setUrl] = useState("https://www.mocksentry.com");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<AnalysisResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleAnalyze(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setData(null);

    try {
      const response = await fetch("/api/extract-summary", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ url }),
      });

      const json = (await response.json()) as AnalysisResponse & { error?: string };

      if (!response.ok) {
        throw new Error(json.error || "Something went wrong");
      }

      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-7xl px-4 py-8 lg:px-8 lg:py-10">
        <header className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-sky-300/80">
            Website Analyzer
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-white lg:text-5xl">
            Extract + AI Summary
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-300 lg:text-base">
            Paste a public URL and the app will extract the page content, send it
            to Gemini, and render a clean human-friendly analysis.
          </p>
        </header>

        <div className="grid gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
          <aside className="space-y-6 xl:sticky xl:top-6 xl:h-[calc(100vh-3rem)] xl:overflow-y-auto xl:pr-1">
            <section className="rounded-3xl border border-slate-800/80 bg-white/5 p-5 backdrop-blur">
              <h2 className="text-lg font-semibold text-white">Analyze a website</h2>
              <p className="mt-1 text-sm text-slate-400">
                This page uses the raw extractor first, then asks Gemini to format the result.
              </p>

              <form className="mt-5 space-y-4" onSubmit={handleAnalyze}>
                <div>
                  <label
                    htmlFor="url"
                    className="mb-2 block text-sm font-medium text-slate-300"
                  >
                    URL
                  </label>
                  <input
                    id="url"
                    type="url"
                    value={url}
                    onChange={e => setUrl(e.target.value)}
                    placeholder="https://www.mocksentry.com"
                    className="w-full rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-2xl bg-sky-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Analyzing..." : "Analyze website"}
                </button>
              </form>
            </section>

            <section className="rounded-3xl border border-slate-800/80 bg-white/5 p-5 backdrop-blur">
              <h2 className="text-lg font-semibold text-white">What this does</h2>
              <ul className="mt-4 space-y-3 text-sm leading-7 text-slate-300">
                <li className="rounded-2xl bg-slate-950/60 px-4 py-3">
                  1. Fetches the webpage HTML on the server.
                </li>
                <li className="rounded-2xl bg-slate-950/60 px-4 py-3">
                  2. Extracts the visible text with Cheerio.
                </li>
                <li className="rounded-2xl bg-slate-950/60 px-4 py-3">
                  3. Sends the clean text to Gemini for formatting.
                </li>
                <li className="rounded-2xl bg-slate-950/60 px-4 py-3">
                  4. Renders the structured result as styled cards.
                </li>
              </ul>
            </section>

            {error ? (
              <section className="rounded-3xl border border-rose-800/60 bg-rose-500/10 p-5">
                <h2 className="text-lg font-semibold text-rose-200">Error</h2>
                <p className="mt-2 text-sm leading-6 text-rose-100">{error}</p>
              </section>
            ) : null}
          </aside>

          <section className="space-y-6 min-w-0">
            {!data ? (
              <div className="rounded-3xl border border-dashed border-slate-700 bg-white/5 p-8 text-sm leading-7 text-slate-400">
                The AI summary will appear here. It will be structured into a clean layout with a summary,
                purpose, audience, key points, and sections.
              </div>
            ) : (
              <>
                <section className="rounded-3xl border border-slate-800/80 bg-white/5 p-5 backdrop-blur">
                  <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
                    <div>
                      <h2 className="text-2xl font-bold text-white">
                        {data.analysis.pageTitle}
                      </h2>
                      <p className="mt-2 text-sm text-slate-400 break-all">
                        {data.url}
                      </p>
                    </div>

                    <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-300 ring-1 ring-emerald-400/30">
                      Analyzed
                    </span>
                  </div>

                  <div className="mt-5 grid gap-4 lg:grid-cols-3">
                    <StatCard
                      label="Title"
                      value={data.extracted.title}
                    />
                    <StatCard
                      label="Summary"
                      value={data.analysis.summary}
                    />
                    <StatCard
                      label="Audience"
                      value={data.analysis.targetAudience}
                    />
                  </div>
                </section>

                <section className="grid gap-6 lg:grid-cols-2">
                  <InfoCard title="What this site is">
                    <p className="text-sm leading-7 text-slate-200">
                      {data.analysis.whatThisSiteIs}
                    </p>
                  </InfoCard>

                  <InfoCard title="Key points">
                    <ul className="space-y-3">
                      {data.analysis.keyPoints.map((point, index) => (
                        <li
                          key={index}
                          className="rounded-2xl bg-slate-950/70 px-4 py-3 text-sm leading-7 text-slate-200"
                        >
                          {point}
                        </li>
                      ))}
                    </ul>
                  </InfoCard>
                </section>

                <section className="rounded-3xl border border-slate-800/80 bg-white/5 p-5 backdrop-blur">
                  <div className="flex items-center justify-between gap-4">
                    <h2 className="text-lg font-semibold text-white">Sections</h2>
                    <span className="text-xs text-slate-500">
                      {data.analysis.sections.length} blocks
                    </span>
                  </div>

                  <div className="mt-4 grid gap-4">
                    {data.analysis.sections.map((section, index) => (
                      <div
                        key={index}
                        className="rounded-3xl border border-slate-800 bg-slate-950/70 p-5"
                      >
                        <h3 className="text-base font-semibold text-white">
                          {section.heading}
                        </h3>
                        <p className="mt-3 text-sm leading-7 text-slate-200">
                          {section.body}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>

                {data.analysis.warnings?.length ? (
                  <section className="rounded-3xl border border-amber-800/60 bg-amber-500/10 p-5">
                    <h2 className="text-lg font-semibold text-amber-200">
                      Notes / Warnings
                    </h2>
                    <ul className="mt-4 space-y-3">
                      {data.analysis.warnings.map((warning, index) => (
                        <li
                          key={index}
                          className="rounded-2xl bg-slate-950/70 px-4 py-3 text-sm leading-7 text-amber-50"
                        >
                          {warning}
                        </li>
                      ))}
                    </ul>
                  </section>
                ) : null}

                <section className="rounded-3xl border border-slate-800/80 bg-white/5 p-5 backdrop-blur">
                  <details>
                    <summary className="cursor-pointer text-lg font-semibold text-white">
                      Raw extracted text
                    </summary>
                    <pre className="mt-4 max-h-[32rem] overflow-auto rounded-3xl bg-slate-950/80 p-5 text-xs leading-6 text-slate-300 whitespace-pre-wrap break-words">
                      {data.extracted.content}
                    </pre>
                  </details>
                </section>
              </>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

function InfoCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-slate-800/80 bg-white/5 p-5 backdrop-blur">
      <h2 className="text-lg font-semibold text-white">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function StatCard({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-950/70 p-5">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">
        {label}
      </p>
      <p className="mt-3 text-sm leading-7 text-slate-100 break-words">
        {value}
      </p>
    </div>
  );
}