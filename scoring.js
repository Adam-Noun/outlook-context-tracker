export function getSentimentClass(sentiment) {
  const value = sentiment.toLowerCase();

  if (value.includes("positive") && value.includes("cautiously")) return "mixed";
  if (value.includes("positive")) return "positive";
  if (value.includes("frustrated")) return "negative";
  if (value.includes("negative")) return "negative";
  if (value.includes("neutral")) return "neutral";

  return "mixed";
}

export function getLevelClass(level) {
  return level.toLowerCase();
}

export function getLevelWeight(level) {
  const map = {
    high: 3,
    medium: 2,
    low: 1
  };

  return map[level.toLowerCase()] || 0;
}

export function getSentimentWeight(sentiment) {
  const value = sentiment.toLowerCase();

  if (value.includes("frustrated") || value.includes("negative")) return 10;
  if (value.includes("cautiously") || value.includes("mixed")) return 7;
  if (value.includes("neutral")) return 5;
  if (value.includes("positive")) return 2;

  return 6;
}

export function getScoreBreakdown(thread) {
  const priorityScoreMap = { high: 30, medium: 20, low: 10 };
  const riskScoreMap = { high: 30, medium: 20, low: 10 };
  const urgencyScoreMap = { high: 30, medium: 20, low: 10 };

  const priorityScore = priorityScoreMap[thread.priority.toLowerCase()] || 0;
  const riskScore = riskScoreMap[thread.risk.toLowerCase()] || 0;
  const urgencyScore = urgencyScoreMap[thread.urgency.toLowerCase()] || 0;
  const sentimentScore = getSentimentWeight(thread.sentiment);

  return {
    priorityScore,
    riskScore,
    urgencyScore,
    sentimentScore,
    total: priorityScore + riskScore + urgencyScore + sentimentScore
  };
}

export function calculateSmartScore(thread) {
  return getScoreBreakdown(thread).total;
}

export function getSmartScoreReason(thread) {
  const parts = [];

  if (thread.priority.toLowerCase() === "high") parts.push("high priority");
  if (thread.risk.toLowerCase() === "high") parts.push("high risk");
  if (thread.urgency.toLowerCase() === "high") parts.push("high urgency");
  if (getSentimentClass(thread.sentiment) === "negative") parts.push("negative customer sentiment");
  if (getSentimentClass(thread.sentiment) === "mixed") parts.push("mixed customer sentiment");

  if (!parts.length) {
    return "Recommended based on overall conversation balance and follow-up relevance.";
  }

  return `Recommended because of ${parts.join(", ")}.`;
}