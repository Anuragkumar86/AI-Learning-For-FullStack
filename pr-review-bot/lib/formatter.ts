import type { Review } from "./schemas/review-schema";

function formatSection(title: string, items: string[]) {
  if (items.length === 0) {
    return "";
  }

  return `
## ${title}

${items.map(item => `- ${item}`).join("\n")}
`;
}

export function formatReview(review: Review) {
  return `
# 🤖 AI Code Review

---

## 📋 Overall Summary

${review.summary}

${formatSection("✅ Positive Changes", review.positives)}

${formatSection("⚠️ Issues", review.issues)}

${formatSection("🔒 Security", review.security)}

${formatSection("⚡ Performance", review.performance)}

${formatSection("💡 Suggestions", review.suggestions)}

---

## 🚦 Recommendation

**${review.recommendation}**
`;
}