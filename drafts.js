import {
  getSelectedThread,
  getThreadDraftState,
  setThreadDraftState,
  getDraftStateByThread
} from "./state.js";
import {
  persistDraftStateToStorage
} from "./storage.js";
import {
  buildSummaryInsights,
  getLatestCustomerConcern
} from "./intelligence.js";

function persistAllDraftState() {
  persistDraftStateToStorage(getDraftStateByThread());
}

function safeArray(value) {
  return Array.isArray(value) ? value : [];
}

function getContactName(thread) {
  return thread?.contact?.name || "Customer";
}

function getFirstName(thread) {
  const fullName = getContactName(thread).trim();
  return fullName.split(" ")[0] || "there";
}

function getFollowUpText(thread) {
  return thread?.followUp || "Confirm the next step, ownership, and expected timing.";
}

function getActionItems(thread) {
  const actionItems = safeArray(thread?.actionItems).filter(Boolean);
  return {
    actionOne: actionItems[0] || "confirm the next step",
    actionTwo: actionItems[1] || "align on ownership"
  };
}

function getDraftScenarioContent(thread) {
  const insights = buildSummaryInsights(thread);
  const concern = getLatestCustomerConcern(thread);
  const firstName = getFirstName(thread);
  const contactName = getContactName(thread);
  const { actionOne, actionTwo } = getActionItems(thread);
  const followUp = getFollowUpText(thread);

  const scenarioMap = {
    incident: {
      opening: "I understand the concern around the current service situation and appreciate you flagging it clearly.",
      body: `I’m coordinating internally on the service-related items, including ${actionOne.toLowerCase()} and ${actionTwo.toLowerCase()}. I want to make sure we give you a clear status update, ownership, and timing for the next communication.`,
      closing: "In the meantime, I’ll make sure the next update is structured and actionable.",
      meeting: "If helpful, we can also set up a short review to walk through status and next steps live."
    },
    renewal: {
      opening: "Thank you for sharing the additional context around your priorities and current questions.",
      body: `I’m reviewing the value-related points raised here, including ${actionOne.toLowerCase()} and ${actionTwo.toLowerCase()}. I want to make sure the next response clearly addresses outcomes, stakeholder concerns, and the path forward.`,
      closing: "I’ll follow up with a more structured summary so the next decision is easier to evaluate.",
      meeting: "If useful, I’d be happy to organize a stakeholder discussion to review value, priorities, and next steps together."
    },
    onboarding: {
      opening: "Thank you for outlining the current onboarding situation and the points that still need attention.",
      body: `I’m reviewing the open implementation items, including ${actionOne.toLowerCase()} and ${actionTwo.toLowerCase()}, so we can remove blockers and keep progress moving.`,
      closing: "My goal is to make the next step and ownership as clear as possible.",
      meeting: "If helpful, we can also coordinate a short working session to review blockers directly."
    },
    adoption: {
      opening: "Thank you for the added detail on current usage and rollout progress.",
      body: `I’m reviewing the adoption-related items in this thread, including ${actionOne.toLowerCase()} and ${actionTwo.toLowerCase()}, so we can make the next enablement step more concrete.`,
      closing: "I’ll follow up with a clearer summary of recommended actions and ownership.",
      meeting: "If helpful, I’d be glad to set up a quick discussion to align on rollout priorities."
    },
    executive_reporting: {
      opening: "Thank you for the additional context. I understand the importance of presenting this clearly for stakeholders.",
      body: `I’m reviewing the items raised here, including ${actionOne.toLowerCase()} and ${actionTwo.toLowerCase()}, and I’ll prepare a more concise follow-up that supports decision-making and executive visibility.`,
      closing: "I want to make sure the next response is clear, structured, and easy to share.",
      meeting: "If useful, we can also schedule a short review to align on the narrative and the recommended next step."
    },
    general_followup: {
      opening: "Thank you for your message and for sharing the additional context.",
      body: `I’m reviewing the open items from this conversation, including ${actionOne.toLowerCase()} and ${actionTwo.toLowerCase()}, and I’ll follow up with a clearer update on the next steps.`,
      closing: "I want to make sure the response is actionable and easy to move forward with.",
      meeting: "If helpful, I’m happy to set up a short call to review this together."
    }
  };

  return {
    insights,
    concern,
    firstName,
    contactName,
    followUp,
    ...scenarioMap[insights.scenarioType]
  };
}

export function createDraftVariant(thread, tone, variantNumber) {
  const scenario = getDraftScenarioContent(thread);
  const safeTone = tone || "professional";

  const variants = {
    "very-formal": [
      `Dear ${scenario.contactName},

${scenario.opening}

I have noted the latest concern raised: "${scenario.concern}"

${scenario.body}

Recommended next step:
${scenario.followUp}

${scenario.closing}
${scenario.meeting}

Kind regards,
[Your Name]`,
      `Dear ${scenario.contactName},

Thank you for your correspondence.

I have reviewed the current thread and noted your latest concern: "${scenario.concern}"

${scenario.body}

Recommended next step:
${scenario.followUp}

${scenario.closing}

Please feel free to let me know if a short meeting would be helpful to review this in more detail.

Sincerely,
[Your Name]`,
      `Dear ${scenario.contactName},

Many thanks for the additional context.

I understand the focus of this thread and have noted the latest concern: "${scenario.concern}"

${scenario.body}

Recommended next step:
${scenario.followUp}

${scenario.closing}
${scenario.meeting}

Kind regards,
[Your Name]`
    ],
    formal: [
      `Hello ${scenario.contactName},

${scenario.opening}

I’ve noted the latest concern raised in the thread: "${scenario.concern}"

${scenario.body}

Recommended next step:
${scenario.followUp}

${scenario.closing}
${scenario.meeting}

Kind regards,
[Your Name]`,
      `Hello ${scenario.contactName},

Thank you for the additional context.

I’ve reviewed the open items in this conversation and noted the latest concern: "${scenario.concern}"

${scenario.body}

Recommended next step:
${scenario.followUp}

${scenario.closing}

Please let me know if you would like to review this together in a short meeting.

Best regards,
[Your Name]`,
      `Hello ${scenario.contactName},

Thank you for your note.

I understand the focus of the thread and have captured the latest concern raised: "${scenario.concern}"

${scenario.body}

Recommended next step:
${scenario.followUp}

${scenario.closing}

If useful, I would be happy to discuss this live as well.

Kind regards,
[Your Name]`
    ],
    professional: [
      `Hello ${scenario.contactName},

${scenario.opening}

I’ve noted the latest concern in the thread: "${scenario.concern}"

${scenario.body}

Recommended next step:
${scenario.followUp}

${scenario.closing}
${scenario.meeting}

Best,
[Your Name]`,
      `Hello ${scenario.contactName},

Thanks for your message.

I’ve reviewed the latest concern raised here: "${scenario.concern}"

${scenario.body}

Recommended next step:
${scenario.followUp}

${scenario.closing}

Happy to discuss live as well if that would be useful.

Best regards,
[Your Name]`,
      `Hello ${scenario.contactName},

Thank you for the added detail.

I’ve taken note of the latest concern from the thread: "${scenario.concern}"

${scenario.body}

Recommended next step:
${scenario.followUp}

${scenario.closing}
${scenario.meeting}

Best,
[Your Name]`
    ],
    neutral: [
      `Hi ${scenario.firstName},

Thanks for your message.

I’ve noted the latest concern here: "${scenario.concern}"

${scenario.body}

Next step:
${scenario.followUp}

${scenario.closing}

Best,
[Your Name]`,
      `Hi ${scenario.firstName},

Appreciate the note.

I’ve reviewed the latest concern raised in the thread: "${scenario.concern}"

${scenario.body}

Next step:
${scenario.followUp}

${scenario.meeting}

Best,
[Your Name]`,
      `Hi ${scenario.firstName},

Thanks for the extra context.

I’ve captured the current concern in the thread: "${scenario.concern}"

${scenario.body}

Next step:
${scenario.followUp}

${scenario.closing}

Best,
[Your Name]`
    ],
    warm: [
      `Hi ${scenario.firstName},

Thanks for the added detail here.

I’ve noted the latest concern from the thread: "${scenario.concern}"

${scenario.body}

Recommended next step:
${scenario.followUp}

${scenario.closing}
${scenario.meeting}

Best,
[Your Name]`,
      `Hi ${scenario.firstName},

Really appreciate the extra context.

I’ve reviewed the latest concern you raised: "${scenario.concern}"

${scenario.body}

Recommended next step:
${scenario.followUp}

${scenario.closing}

Happy to coordinate live if that would help.

Best,
[Your Name]`,
      `Hi ${scenario.firstName},

Thanks for outlining this so clearly.

I’ve captured the latest concern in the conversation: "${scenario.concern}"

${scenario.body}

Recommended next step:
${scenario.followUp}

${scenario.meeting}

Best,
[Your Name]`
    ],
    friendly: [
      `Hi ${scenario.firstName},

Thanks so much for the message.

I’ve noted the latest concern in the thread: "${scenario.concern}"

${scenario.body}

Next step:
${scenario.followUp}

${scenario.closing}
${scenario.meeting}

Best,
[Your Name]`,
      `Hi ${scenario.firstName},

Really appreciate you sending this over.

I’ve reviewed the current concern you flagged: "${scenario.concern}"

${scenario.body}

Next step:
${scenario.followUp}

Happy to jump on a quick call too if that’s easier.

Best,
[Your Name]`,
      `Hi ${scenario.firstName},

Thanks for the extra context here.

I’ve captured the latest concern raised in the thread: "${scenario.concern}"

${scenario.body}

Next step:
${scenario.followUp}

${scenario.closing}

Best,
[Your Name]`
    ],
    concise: [
      `Hi ${scenario.firstName},

Thanks for your message.

I’ve noted the latest concern: "${scenario.concern}"

${scenario.body}

Next step:
${scenario.followUp}

Best,
[Your Name]`,
      `Hi ${scenario.firstName},

Thanks for the update.

I’m reviewing the current concern raised here and will follow up with the next steps shortly.

Next step:
${scenario.followUp}

Best,
[Your Name]`,
      `Hi ${scenario.firstName},

Appreciate the note.

I’ve reviewed the latest concern in the thread and will follow up with a clearer next step.

Next step:
${scenario.followUp}

Best,
[Your Name]`
    ]
  };

  const resolvedVariants = variants[safeTone] || variants.professional;
  return resolvedVariants[variantNumber] || resolvedVariants[0];
}

export function generateDraftVariations(thread, tone) {
  return [
    createDraftVariant(thread, tone, 0),
    createDraftVariant(thread, tone, 1),
    createDraftVariant(thread, tone, 2)
  ];
}

export function initializeDraftStateForThread(thread, tone) {
  const generated = generateDraftVariations(thread, tone);
  const state = {
    tone: tone || "professional",
    selectedIndex: 0,
    variations: generated.map((text) => ({
      original: text,
      current: text
    }))
  };

  setThreadDraftState(String(thread.id), state);
  persistAllDraftState();
  return state;
}

export function getActiveDraftState() {
  const currentThread = getSelectedThread();
  if (!currentThread) return null;
  return getThreadDraftState(String(currentThread.id));
}

export function saveCurrentComposerToState(draftText) {
  const currentThread = getSelectedThread();
  const state = getActiveDraftState();

  if (!currentThread || !state) return;

  const activeVariation = state.variations[state.selectedIndex];
  if (!activeVariation) return;

  activeVariation.current = draftText;
  setThreadDraftState(String(currentThread.id), state);
  persistAllDraftState();
}

export function hasEditedDraftsForThread(threadId) {
  const state = getThreadDraftState(String(threadId));
  if (!state) return false;

  return state.variations.some((variation) => variation.current !== variation.original);
}

export function selectDraftVariation(threadId, selectedIndex) {
  const state = getThreadDraftState(String(threadId));
  if (!state) return null;

  state.selectedIndex = selectedIndex;
  setThreadDraftState(String(threadId), state);
  persistAllDraftState();
  return state;
}

export function resetCurrentVariation() {
  const currentThread = getSelectedThread();
  const state = getActiveDraftState();

  if (!currentThread || !state) return null;

  const activeVariation = state.variations[state.selectedIndex];
  if (!activeVariation) return null;

  activeVariation.current = activeVariation.original;
  setThreadDraftState(String(currentThread.id), state);
  persistAllDraftState();

  return {
    state,
    text: activeVariation.current
  };
}

export function updateActiveVariationContent(newText) {
  const currentThread = getSelectedThread();
  const state = getActiveDraftState();
  if (!currentThread || !state) return null;

  state.variations[state.selectedIndex].current = newText;
  setThreadDraftState(String(currentThread.id), state);
  persistAllDraftState();
  return state;
}

export function shortenText(text) {
  const lines = (text || "").split("\n").filter((line) => line.trim() !== "");
  if (lines.length <= 4) return text;

  const shortened = [
    lines[0],
    "",
    ...lines.slice(1, Math.min(lines.length - 2, 4)),
    "",
    lines[lines.length - 1]
  ];

  return shortened.join("\n");
}

export function expandText(text) {
  if (!(text || "").trim()) return text;

  return `${text}

Additional context:
I also want to make sure the response is aligned to the priorities discussed and that the next steps are easy for your team to review.

Please let me know if it would be helpful for me to summarize this in a short meeting as well.`;
}

export function makeMoreFormal(text) {
  if (!(text || "").trim()) return text;

  return text
    .replace(/\bHi\b/g, "Hello")
    .replace(/\bThanks so much\b/g, "Thank you very much")
    .replace(/\bThanks\b/g, "Thank you")
    .replace(/\bHappy to\b/g, "I would be pleased to")
    .replace(/\bLet me know\b/g, "Please let me know")
    .replace(/\bBest,\b/g, "Kind regards,");
}

export function makeFriendlier(text) {
  if (!(text || "").trim()) return text;

  return text
    .replace(/\bDear\b/g, "Hi")
    .replace(/\bThank you\b/g, "Thanks")
    .replace(/\bPlease let me know\b/g, "Let me know")
    .replace(/\bKind regards,\b/g, "Best,")
    .replace(/\bSincerely,\b/g, "Best,");
}

export function insertBulletSummary(text, thread) {
  const insights = buildSummaryInsights(thread);
  const bullets = [
    "Quick summary:",
    `- Scenario: ${insights.scenarioLabel}`,
    `- Focus: ${insights.focus}`,
    `- Next step: ${getFollowUpText(thread)}`,
    ""
  ].join("\n");

  if (!(text || "").trim()) return bullets;
  return `${bullets}\n${text}`;
}