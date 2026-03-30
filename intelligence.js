import { getSentimentClass } from "./scoring.js";

function normalizeText(value) {
  return (value || "").toString().toLowerCase().trim();
}

function safeArray(value) {
  return Array.isArray(value) ? value : [];
}

function collectThreadText(thread) {
  const subject = normalizeText(thread?.subject);
  const preview = normalizeText(thread?.preview);
  const summary = normalizeText(thread?.summary);
  const relationshipContext = normalizeText(thread?.relationshipContext);
  const actionItems = safeArray(thread?.actionItems).join(" ").toLowerCase();
  const messages = safeArray(thread?.messages)
    .map((message) => `${message?.from || ""} ${message?.body || ""}`.toLowerCase())
    .join(" ");
  const role = normalizeText(thread?.contact?.role);
  const company = normalizeText(thread?.contact?.company);

  return `${subject} ${preview} ${summary} ${relationshipContext} ${actionItems} ${messages} ${role} ${company}`.trim();
}

function includesAny(text, keywords) {
  return keywords.some((keyword) => text.includes(keyword));
}

export function classifyThreadScenario(thread) {
  const text = collectThreadText(thread);

  if (
    includesAny(text, [
      "outage",
      "incident",
      "service disruption",
      "downtime",
      "sla breach",
      "restoration",
      "sev1",
      "sev 1",
      "critical issue"
    ])
  ) {
    return "incident";
  }

  if (
    includesAny(text, [
      "renewal",
      "renew",
      "roi",
      "commercial review",
      "budget",
      "procurement",
      "contract"
    ])
  ) {
    return "renewal";
  }

  if (
    includesAny(text, [
      "onboarding",
      "activation",
      "implementation",
      "go-live",
      "go live",
      "launch",
      "kickoff"
    ])
  ) {
    return "onboarding";
  }

  if (
    includesAny(text, [
      "adoption",
      "usage",
      "engagement",
      "rollout",
      "enablement",
      "dashboard",
      "utilization"
    ])
  ) {
    return "adoption";
  }

  if (
    includesAny(text, [
      "executive",
      "qbr",
      "steering committee",
      "board",
      "reporting",
      "leadership update"
    ])
  ) {
    return "executive_reporting";
  }

  return "general_followup";
}

export function getScenarioLabel(scenarioType) {
  const labels = {
    incident: "Incident / Service Risk",
    renewal: "Renewal / Value Review",
    onboarding: "Onboarding / Activation",
    adoption: "Adoption / Engagement",
    executive_reporting: "Executive Reporting / QBR",
    general_followup: "General Follow-Up"
  };

  return labels[scenarioType] || "General Follow-Up";
}

export function getLatestCustomerMessage(thread) {
  const messages = safeArray(thread?.messages);
  if (!messages.length) return null;

  const contactName = normalizeText(thread?.contact?.name);
  const firstName = contactName.split(" ")[0] || "";
  const lastName = contactName.split(" ").slice(1).join(" ");

  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const message = messages[i];
    const from = normalizeText(message?.from);

    if (
      (firstName && from.includes(firstName)) ||
      (lastName && from.includes(lastName)) ||
      (contactName && from.includes(contactName))
    ) {
      return message;
    }
  }

  return messages[messages.length - 1];
}

export function getLatestCustomerConcern(thread) {
  const latestMessage = getLatestCustomerMessage(thread);
  const previewFallback = thread?.preview || "Customer follow-up is needed.";

  if (!latestMessage || !latestMessage.body) return previewFallback;

  const body = latestMessage.body.replace(/\s+/g, " ").trim();
  if (!body) return previewFallback;
  if (body.length <= 180) return body;

  return `${body.slice(0, 180)}...`;
}

export function buildSummaryInsights(thread) {
  const scenarioType = classifyThreadScenario(thread);
  const sentimentClass = getSentimentClass(thread?.sentiment || "Neutral");
  const concern = getLatestCustomerConcern(thread);
  const baseSummary = thread?.summary || thread?.preview || "This conversation needs follow-up review.";

  let what = baseSummary;
  let why = "This thread should be monitored to maintain progress and avoid unnecessary delays.";
  let focus = "Respond with a clear next-step summary, ownership, and timing.";

  if (scenarioType === "incident") {
    what = `The conversation indicates a service-related risk or disruption that may be affecting the customer. Latest concern: ${concern}`;
    why = "Service issues can quickly damage trust, create escalation pressure, and require tighter internal coordination.";
    focus = "Acknowledge impact, provide an interim status update, name the owner, and commit to the next customer update.";
  }

  if (scenarioType === "renewal") {
    what = `The thread suggests a value, ROI, or renewal-oriented discussion where the customer may need stronger proof of outcomes. Latest concern: ${concern}`;
    why = "If value is unclear, commercial risk can increase and stakeholders may hesitate to renew or expand.";
    focus = "Respond with evidence of impact, align on success criteria, and propose a stakeholder review if needed.";
  }

  if (scenarioType === "onboarding") {
    what = `The conversation reflects onboarding, implementation, or activation progress that may be blocked or slowing down. Latest concern: ${concern}`;
    why = "Early friction can delay time-to-value, reduce confidence, and create adoption risk later.";
    focus = "Clarify blockers, assign owners, confirm timing, and offer targeted enablement to keep launch momentum.";
  }

  if (scenarioType === "adoption") {
    what = `The thread is centered on product usage, engagement, or rollout progress and may require clearer guidance to sustain adoption. Latest concern: ${concern}`;
    why = "Adoption gaps can limit realized value and often signal the need for more focused enablement or alignment.";
    focus = "Provide a structured follow-up with owners, adoption goals, and the next enablement or rollout step.";
  }

  if (scenarioType === "executive_reporting") {
    what = `The conversation appears tied to executive visibility, QBR preparation, or reporting clarity. Latest concern: ${concern}`;
    why = "Executive-facing threads need crisp framing because they influence stakeholder confidence and future decisions.";
    focus = "Summarize outcomes clearly, simplify the narrative, and prepare a concise recommendation or decision-ready update.";
  }

  if (scenarioType === "general_followup") {
    if (sentimentClass === "negative") {
      why = "Negative tone suggests the customer may be losing confidence if the follow-up is vague or delayed.";
      focus = "Respond with precision, accountability, and a concrete path forward.";
    } else if (sentimentClass === "mixed") {
      why = "Mixed tone suggests the customer sees potential progress but still needs more clarity or reassurance.";
      focus = "Clarify ownership, timing, and the specific next step that moves the thread forward.";
    }
  }

  return {
    scenarioType,
    scenarioLabel: getScenarioLabel(scenarioType),
    what,
    why,
    focus,
    concern
  };
}