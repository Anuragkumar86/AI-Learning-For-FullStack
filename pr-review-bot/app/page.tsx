import { connectDB } from "@/lib/mongodb";
import { ReviewModel } from "@/lib/models/Review";

export const dynamic = "force-dynamic";

type AIReview = {
  summary: string;
  positives: string[];
  issues: string[];
  security: string[];
  performance: string[];
  suggestions: string[];
  recommendation: "Approve" | "Approve with Suggestions" | "Request Changes";
};

type ReviewRecord = {
  _id: string;
  owner: string;
  repo: string;
  pullNumber: number;
  title: string;
  author: string;
  action: string;
  event: string;
  deliveryId: string;
  diff: string;
  review: AIReview;
  githubCommentUrl?: string;
  createdAt: string | Date;
  updatedAt: string | Date;
};

function formatDate(value: string | Date) {
  const date = new Date(value);
  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function recommendationStyle(recommendation: AIReview["recommendation"]) {
  switch (recommendation) {
    case "Approve":
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-300";
    case "Approve with Suggestions":
      return "border-amber-500/30 bg-amber-500/10 text-amber-300";
    case "Request Changes":
      return "border-rose-500/30 bg-rose-500/10 text-rose-300";
    default:
      return "border-slate-500/30 bg-slate-500/10 text-slate-300";
  }
}

function recommendationIcon(recommendation: AIReview["recommendation"]) {
  switch (recommendation) {
    case "Approve":
      return "🟢";
    case "Approve with Suggestions":
      return "🟡";
    case "Request Changes":
      return "🔴";
    default:
      return "⚪";
  }
}

function sectionBlock(title: string, items: string[], emptyText = "No items found") {
  return (
    <section className="rounded-2xl border border-slate-800/80 bg-slate-950/40 p-5 shadow-lg shadow-black/20">
      <h3 className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-slate-300">
        {title}
      </h3>

      {items.length > 0 ? (
        <ul className="space-y-2 text-sm leading-6 text-slate-200">
          {items.map((item, index) => (
            <li
              key={`${title}-${index}`}
              className="rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-3"
            >
              {item}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-slate-400">{emptyText}</p>
      )}
    </section>
  );
}

function metaChip(label: string, value: string) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/70 px-4 py-3">
      <p className="text-[11px] uppercase tracking-[0.18em] text-slate-500">
        {label}
      </p>
      <p className="mt-1 text-sm font-medium text-slate-100 break-all">{value}</p>
    </div>
  );
}

function statCard(label: string, value: string, hint: string) {
  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-950/70 p-5 shadow-lg shadow-black/20">
      <p className="text-xs uppercase tracking-[0.2em] text-slate-500">{label}</p>
      <p className="mt-3 text-3xl font-bold text-white">{value}</p>
      <p className="mt-2 text-sm text-slate-400">{hint}</p>
    </div>
  );
}

export default async function Home() {
  await connectDB();

  const rawReviews = await ReviewModel.find()
    .sort({ createdAt: -1 })
    .lean();

  const reviews: ReviewRecord[] = rawReviews.map((item: any) => ({
    _id: String(item._id),
    owner: item.owner,
    repo: item.repo,
    pullNumber: item.pullNumber,
    title: item.title,
    author: item.author,
    action: item.action,
    event: item.event,
    deliveryId: item.deliveryId,
    diff: item.diff,
    review: item.review,
    githubCommentUrl: item.githubCommentUrl || "",
    createdAt: item.createdAt ? new Date(item.createdAt).toISOString() : new Date().toISOString(),
    updatedAt: item.updatedAt ? new Date(item.updatedAt).toISOString() : new Date().toISOString(),
  }));

  const total = reviews.length;
  const approvals = reviews.filter((r) => r.review.recommendation === "Approve").length;
  const suggestionCount = reviews.filter(
    (r) => r.review.recommendation === "Approve with Suggestions"
  ).length;
  const changesCount = reviews.filter(
    (r) => r.review.recommendation === "Request Changes"
  ).length;

  const latestRepo = total > 0 ? `${reviews[0].owner}/${reviews[0].repo}` : "No reviews yet";

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.12),_transparent_35%),linear-gradient(to_bottom,_#020617,_#0f172a)] text-slate-100">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <header className="mb-8 overflow-hidden rounded-[2rem] border border-slate-800 bg-slate-950/60 p-6 shadow-2xl shadow-black/30 backdrop-blur">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="inline-flex items-center rounded-full border border-cyan-500/20 bg-cyan-500/10 px-4 py-1 text-xs font-medium tracking-[0.2em] text-cyan-300">
                AI PR REVIEW DASHBOARD
              </div>
              <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                GitHub PR reviews, AI feedback, and diff details in one place.
              </h1>
              <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-400 sm:text-base">
                Every webhook delivery is stored in MongoDB, reviewed by Gemini through
                LangChain, posted back to GitHub, and displayed here as a clean dashboard.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 px-4 py-3">
                <p className="text-[11px] uppercase tracking-[0.18em] text-slate-500">Latest Repository</p>
                <p className="mt-1 text-sm font-medium text-slate-100">{latestRepo}</p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 px-4 py-3">
                <p className="text-[11px] uppercase tracking-[0.18em] text-slate-500">Latest Activity</p>
                <p className="mt-1 text-sm font-medium text-slate-100">
                  {total > 0 ? formatDate(reviews[0].createdAt) : "No data yet"}
                </p>
              </div>
            </div>
          </div>
        </header>

        <section className="mb-8 grid gap-4 md:grid-cols-4">
          {statCard("Total Reviews", String(total), "All saved webhook review records")}
          {statCard("Approve", String(approvals), "PRs the model marked as safe to merge")}
          {statCard("Approve + Suggestions", String(suggestionCount), "Good PRs with follow-up notes")}
          {statCard("Request Changes", String(changesCount), "PRs that need more work")}
        </section>

        {reviews.length === 0 ? (
          <section className="rounded-[2rem] border border-slate-800 bg-slate-950/60 p-10 text-center shadow-2xl shadow-black/30">
            <h2 className="text-2xl font-semibold text-white">No reviews found yet</h2>
            <p className="mt-3 text-sm text-slate-400">
              Create a pull request and trigger the webhook to see the dashboard fill up.
            </p>
          </section>
        ) : (
          <div className="space-y-8">
            {reviews.map((review) => (
              <article
                key={review._id}
                className="overflow-hidden rounded-[2rem] border border-slate-800 bg-slate-950/60 shadow-2xl shadow-black/30"
              >
                <div className="border-b border-slate-800 px-6 py-5 sm:px-8">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-sm text-slate-400">
                        <span className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1">
                          {review.owner} / {review.repo}
                        </span>
                        <span className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1">
                          PR #{review.pullNumber}
                        </span>
                        <span className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1">
                          {review.action}
                        </span>
                        <span className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1">
                          {review.event}
                        </span>
                      </div>

                      <h2 className="mt-4 text-2xl font-bold text-white sm:text-3xl">
                        {review.title}
                      </h2>

                      <p className="mt-2 text-sm text-slate-400">
                        Reviewed for <span className="text-slate-200">{review.author}</span> •{" "}
                        Delivery ID: <span className="break-all">{review.deliveryId}</span>
                      </p>
                    </div>

                    <div
                      className={`inline-flex w-fit items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold ${recommendationStyle(
                        review.review.recommendation
                      )}`}
                    >
                      <span>{recommendationIcon(review.review.recommendation)}</span>
                      <span>{review.review.recommendation}</span>
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 px-6 py-6 sm:px-8 lg:grid-cols-2 xl:grid-cols-3">
                  {metaChip("Owner", review.owner)}
                  {metaChip("Repo", review.repo)}
                  {metaChip("Pull Number", `#${review.pullNumber}`)}
                  {metaChip("Author", review.author)}
                  {metaChip("Action", review.action)}
                  {metaChip("Created At", formatDate(review.createdAt))}
                </div>

                <div className="grid gap-6 px-6 pb-6 sm:px-8">
                  <section className="rounded-2xl border border-slate-800/80 bg-slate-950/40 p-5 shadow-lg shadow-black/20">
                    <h3 className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-slate-300">
                      Overall Summary
                    </h3>
                    <p className="text-sm leading-7 text-slate-200">{review.review.summary}</p>
                  </section>

                  <div className="grid gap-4 xl:grid-cols-2">
                    {sectionBlock("Positive Changes", review.review.positives, "No positives reported")}
                    {sectionBlock("Issues", review.review.issues, "No issues reported")}
                    {sectionBlock("Security", review.review.security, "No security concerns reported")}
                    {sectionBlock("Performance", review.review.performance, "No performance concerns reported")}
                    {sectionBlock("Suggestions", review.review.suggestions, "No suggestions reported")}
                  </div>

                  <details className="group rounded-2xl border border-slate-800 bg-slate-950/40 p-5 shadow-lg shadow-black/20">
                    <summary className="cursor-pointer list-none text-sm font-semibold uppercase tracking-[0.18em] text-slate-300">
                      <span className="mr-2 inline-block transition-transform group-open:rotate-90">
                        ▶
                      </span>
                      Git Diff
                    </summary>

                    <div className="mt-5 rounded-2xl border border-slate-800 bg-slate-950 p-4">
                      <pre className="max-h-[32rem] overflow-auto whitespace-pre-wrap break-words font-mono text-xs leading-6 text-slate-300">
                        {review.diff}
                      </pre>
                    </div>
                  </details>

                  <div className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-950/50 p-5 md:flex-row md:items-center md:justify-between">
                    <div>
                      <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
                        GitHub Comment
                      </p>
                      <p className="mt-1 text-sm text-slate-300">
                        {review.githubCommentUrl ? "Posted successfully" : "Not available"}
                      </p>
                    </div>

                    {review.githubCommentUrl ? (
                      <a
                        href={review.githubCommentUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center rounded-2xl border border-cyan-500/30 bg-cyan-500/10 px-5 py-3 text-sm font-semibold text-cyan-300 transition hover:bg-cyan-500/20"
                      >
                        Open GitHub Comment
                      </a>
                    ) : null}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}