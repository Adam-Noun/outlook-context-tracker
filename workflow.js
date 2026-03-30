import {
  getWorkflowState,
  setWorkflowState,
  getWorkflowStateByThread,
  getSelectedThread
} from "./state.js";
import {
  persistWorkflowStateToStorage
} from "./storage.js";
import {
  calculateSmartScore,
  getSentimentClass
} from "./scoring.js";
import {
  buildSummaryInsights
} from "./intelligence.js";

function persistAllWorkflowState() {
  persistWorkflowStateToStorage(getWorkflowStateByThread());
}

function addUniqueTask(state, task) {
  if (!task) return;
  if (!state.addedTasks.includes(task)) {
    state.addedTasks.push(task);
  }
}

export function getDefaultWorkflowState(thread) {
  return {
    status: "Open",
    addedTasks: [],
    actionLog: [],
    lastAction: "",
    recommendedAction: getWorkflowRecommendation(thread).recommendedAction
  };
}

export function getThreadWorkflowState(threadId, thread = null) {
  const existing = getWorkflowState(threadId);

  if (existing) return existing;
  if (!thread) return null;

  const state = getDefaultWorkflowState(thread);
  setWorkflowState(threadId, state);
  persistAllWorkflowState();
  return state;
}

export function setThreadWorkflowState(threadId, state) {
  setWorkflowState(threadId, state);
  persistAllWorkflowState();
}

export function getCoordinationRecommendation(thread) {
  const score = calculateSmartScore(thread);
  const risk = (thread?.risk || "").toLowerCase();
  const urgency = (thread?.urgency || "").toLowerCase();
  const sentimentClass = getSentimentClass(thread?.sentiment || "Neutral");
  const insights = buildSummaryInsights(thread);

  let coordinationType = "Email follow-up";
  let owner = "Customer Success Manager";
  let partnerTeams = "None";
  let dueWindow = "Within 3 business days";
  let customerStep = "Send a concise follow-up confirming the next step.";
  let internalStep = "Confirm ownership before replying.";
  let reason = "Maintain continuity and confirm the next step with the customer.";

  if (insights.scenarioType === "incident") {
    coordinationType = "Internal sync + service review";
    owner = "Support/Service Lead";
    partnerTeams = "Engineering, Customer Success";
    dueWindow = "Today";
    customerStep = "Send an interim status update and set the next update time.";
    internalStep = "Confirm incident owner, customer impact, and mitigation status.";
    reason = "Incident-like signals require fast internal alignment and proactive customer communication.";
  } else if (insights.scenarioType === "renewal") {
    coordinationType = "Account alignment meeting";
    owner = "Customer Success Manager + Account Executive";
    partnerTeams = "Sales, Analytics";
    dueWindow = "This week";
    customerStep = "Offer a stakeholder review focused on value, outcomes, and next-period priorities.";
    internalStep = "Prepare outcome evidence and renewal risk notes.";
    reason = "Renewal/value threads benefit from aligned commercial and customer success messaging.";
  } else if (insights.scenarioType === "onboarding") {
    coordinationType = "Implementation check-in";
    owner = "Implementation Lead";
    partnerTeams = "Customer Success, Support";
    dueWindow = "Within 2 business days";
    customerStep = "Confirm blockers and propose the fastest path to activation.";
    internalStep = "Review unresolved onboarding blockers and assign owners.";
    reason = "Onboarding delays should be addressed early to protect time-to-value.";
  } else if (insights.scenarioType === "adoption") {
    coordinationType = "Adoption follow-up";
    owner = "Customer Success Manager";
    partnerTeams = "Enablement, Product Specialist";
    dueWindow = "Within 2 business days";
    customerStep = "Send a structured enablement or rollout follow-up.";
    internalStep = "Review usage gaps and recommended enablement actions.";
    reason = "Adoption threads usually benefit from specific guidance and measurable next steps.";
  } else if (insights.scenarioType === "executive_reporting") {
    coordinationType = "Executive prep";
    owner = "Customer Success Manager";
    partnerTeams = "Account Team, Analytics";
    dueWindow = "This week";
    customerStep = "Share a concise executive-ready summary or propose a review session.";
    internalStep = "Align the narrative, metrics, and recommendations.";
    reason = "Executive-facing threads require clear framing and cross-functional alignment.";
  }

  if (score >= 85 && insights.scenarioType === "general_followup") {
    coordinationType = "Customer meeting";
    owner = "Customer Success Manager";
    partnerTeams = "Relevant internal stakeholders";
    dueWindow = "Within 2 business days";
    customerStep = "Offer a short meeting to resolve open points directly.";
    internalStep = "Prepare the unresolved questions and next-step recommendation.";
    reason = "High smart score indicates this thread should be actively coordinated and advanced.";
  }

  if ((risk === "high" || urgency === "high" || sentimentClass === "negative") && insights.scenarioType === "general_followup") {
    coordinationType = "Internal sync + customer follow-up";
    owner = "Support/Service Lead";
    partnerTeams = "Customer Success";
    dueWindow = "Within 1 business day";
    customerStep = "Provide a fast clarification update.";
    internalStep = "Review risk, urgency, and account impact before replying.";
    reason = "High-risk or time-sensitive signals suggest tighter coordination is needed.";
  }

  return {
    coordinationType,
    owner,
    partnerTeams,
    dueWindow,
    customerStep,
    internalStep,
    reason
  };
}

export function getWorkflowRecommendation(thread) {
  const score = calculateSmartScore(thread);
  const risk = (thread?.risk || "").toLowerCase();
  const urgency = (thread?.urgency || "").toLowerCase();
  const sentimentClass = getSentimentClass(thread?.sentiment || "Neutral");
  const insights = buildSummaryInsights(thread);

  let recommendedAction = "Create Follow-Up Task";
  let reason = "Track the next customer-facing step and ensure follow-up continuity.";
  let tasks = [
    "Document the open items raised in the thread",
    "Assign an owner for the follow-up response",
    "Set a target date for customer confirmation"
  ];

  if (insights.scenarioType === "incident") {
    recommendedAction = "Escalate Internally";
    reason = "Service-risk threads require explicit ownership, mitigation tracking, and fast customer updates.";
    tasks = [
      "Assign incident owner",
      "Document customer impact and current mitigation status",
      "Schedule the next customer update"
    ];
  } else if (insights.scenarioType === "renewal") {
    recommendedAction = "Prepare Meeting";
    reason = "Value and renewal discussions usually benefit from stakeholder alignment and evidence-backed follow-up.";
    tasks = [
      "Compile ROI or value evidence",
      "Align on renewal risks and stakeholder concerns",
      "Prepare a stakeholder review agenda"
    ];
  } else if (insights.scenarioType === "onboarding") {
    recommendedAction = "Create Follow-Up Task";
    reason = "Onboarding threads need concrete blocker tracking and owner-based execution.";
    tasks = [
      "List onboarding blockers",
      "Assign owner for each blocked item",
      "Confirm target activation date"
    ];
  } else if (insights.scenarioType === "adoption") {
    recommendedAction = "Create Follow-Up Task";
    reason = "Adoption-related threads are best handled through structured follow-up and targeted enablement.";
    tasks = [
      "Identify usage or rollout gaps",
      "Define the next enablement step",
      "Confirm adoption checkpoint timing"
    ];
  } else if (insights.scenarioType === "executive_reporting") {
    recommendedAction = "Prepare Meeting";
    reason = "Executive-facing threads benefit from a prepared narrative and aligned decision support.";
    tasks = [
      "Prepare executive summary narrative",
      "Validate metrics and supporting evidence",
      "Define recommendation and decision points"
    ];
  } else {
    if (score >= 85 || urgency === "high") {
      recommendedAction = "Prepare Meeting";
      reason = "The thread appears important enough to align stakeholders and clarify next steps live.";
      tasks = [
        "Add meeting objective and expected outcome",
        "Prepare unresolved customer questions",
        "Capture internal owners before the meeting"
      ];
    }

    if (risk === "high" || sentimentClass === "negative") {
      recommendedAction = "Escalate Internally";
      reason = "Risk or customer dissatisfaction indicates internal review and ownership should be added immediately.";
      tasks = [
        "Add escalation owner",
        "Document customer impact and risk",
        "Track mitigation or recovery actions"
      ];
    }

    if (sentimentClass === "mixed" && urgency !== "high" && risk !== "high") {
      recommendedAction = "Mark as Waiting";
      reason = "The thread may need monitored follow-up while awaiting customer or internal clarification.";
      tasks = [
        "Add waiting reason",
        "Set reminder for follow-up review",
        "Track pending response dependencies"
      ];
    }
  }

  return {
    scenarioType: insights.scenarioType,
    scenarioLabel: insights.scenarioLabel,
    recommendedAction,
    reason,
    tasks
  };
}

export function getNowLabel() {
  return new Date().toLocaleString();
}

export function addWorkflowLogEntry(thread, type, title, content) {
  const state = getThreadWorkflowState(thread.id, thread);
  const newestExisting = state.actionLog[0];

  if (
    newestExisting &&
    newestExisting.type === type &&
    newestExisting.title === title &&
    newestExisting.content === content
  ) {
    return;
  }

  state.actionLog.unshift({
    type,
    title,
    content,
    date: getNowLabel()
  });

  setThreadWorkflowState(thread.id, state);
}

export function applyWorkflowAction(actionType) {
  const thread = getSelectedThread();
  if (!thread) return null;

  const state = getThreadWorkflowState(thread.id, thread);
  let statusMessage = "";

  if (actionType === "task") {
    state.status = "Task Created";
    state.lastAction = "Create Follow-Up Task";
    addUniqueTask(state, "Follow-up task created");
    addWorkflowLogEntry(
      thread,
      "workflow",
      "Follow-up task created",
      "A local follow-up task was created for this thread."
    );
    statusMessage = "Follow-up task created";
  }

  if (actionType === "meeting") {
    state.status = "Meeting Recommended";
    state.lastAction = "Prepare Meeting";
    addUniqueTask(state, "Meeting preparation checklist added");
    addWorkflowLogEntry(
      thread,
      "meeting",
      "Meeting preparation initiated",
      "A meeting preparation workflow was started for this thread."
    );
    statusMessage = "Meeting preparation initiated";
  }

  if (actionType === "waiting") {
    state.status = "Waiting on Customer";
    state.lastAction = "Mark as Waiting";
    addUniqueTask(state, "Waiting review reminder should be added");
    addWorkflowLogEntry(
      thread,
      "workflow",
      "Thread marked as waiting",
      "The thread was marked as waiting on customer or internal clarification."
    );
    statusMessage = "Thread marked as waiting";
  }

  if (actionType === "escalate") {
    state.status = "Escalated";
    state.lastAction = "Escalate Internally";
    addUniqueTask(state, "Escalation owner should be assigned");
    addWorkflowLogEntry(
      thread,
      "escalation",
      "Internal escalation recorded",
      "An internal escalation workflow was recorded for this thread."
    );
    statusMessage = "Internal escalation recorded";
  }

  state.recommendedAction = getWorkflowRecommendation(thread).recommendedAction;
  setThreadWorkflowState(thread.id, state);

  return {
    thread,
    statusMessage
  };
}