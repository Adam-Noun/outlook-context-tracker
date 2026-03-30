import {
  getSelectedThread,
  getSelectedThreadId,
  setSelectedThreadId,
  getDraftState,
  getEmailUiState,
  setEmailUiState
} from "./state.js";
import {
  loadNotesFromStorage,
  persistEmailUiStateToStorage
} from "./storage.js";
import {
  calculateSmartScore,
  getLevelClass,
  getScoreBreakdown,
  getSentimentClass,
  getSmartScoreReason
} from "./scoring.js";
import {
  getThreadWorkflowState,
  getWorkflowRecommendation,
  getCoordinationRecommendation
} from "./workflow.js";
import {
  getActiveDraftState,
  selectDraftVariation
} from "./drafts.js";
import {
  getFilteredAndSortedThreads,
  getTopRecommendedThread
} from "./filters.js";
import { buildSummaryInsights } from "./intelligence.js";

export const elements = {
  threadList: document.getElementById("threadList"),
  threadSubject: document.getElementById("threadSubject"),
  summaryWhat: document.getElementById("summaryWhat"),
  summaryWhy: document.getElementById("summaryWhy"),
  summaryFocus: document.getElementById("summaryFocus"),
  emailChainList: document.getElementById("emailChainList"),
  contactSnapshot: document.getElementById("contactSnapshot"),
  relationshipContext: document.getElementById("relationshipContext"),
  actionItems: document.getElementById("actionItems"),
  followUp: document.getElementById("followUp"),
  threadStatus: document.getElementById("threadStatus"),
  threadPriority: document.getElementById("threadPriority"),
  threadWorkflowStatus: document.getElementById("threadWorkflowStatus"),
  threadSentiment: document.getElementById("threadSentiment"),
  threadRisk: document.getElementById("threadRisk"),
  threadUrgency: document.getElementById("threadUrgency"),
  threadSmartScore: document.getElementById("threadSmartScore"),
  signalSentiment: document.getElementById("signalSentiment"),
  signalRisk: document.getElementById("signalRisk"),
  signalUrgency: document.getElementById("signalUrgency"),
  signalSmartScore: document.getElementById("signalSmartScore"),
  timelineList: document.getElementById("timelineList"),
  messageCount: document.getElementById("messageCount"),
  threadCount: document.getElementById("threadCount"),
  searchInput: document.getElementById("searchInput"),
  riskFilter: document.getElementById("riskFilter"),
  urgencyFilter: document.getElementById("urgencyFilter"),
  priorityFilter: document.getElementById("priorityFilter"),
  sortSelect: document.getElementById("sortSelect"),
  clearFiltersBtn: document.getElementById("clearFiltersBtn"),
  recommendationBanner: document.getElementById("recommendationBanner"),
  recommendedSubject: document.getElementById("recommendedSubject"),
  recommendedReason: document.getElementById("recommendedReason"),
  recommendedScore: document.getElementById("recommendedScore"),
  scoreBreakdown: document.getElementById("scoreBreakdown"),
  recommendedWorkflowAction: document.getElementById("recommendedWorkflowAction"),
  recommendedTasksBlock: document.getElementById("recommendedTasksBlock"),
  coordinationBlock: document.getElementById("coordinationBlock"),
  privateNotes: document.getElementById("privateNotes"),
  saveNotesBtn: document.getElementById("saveNotesBtn"),
  saveStatus: document.getElementById("saveStatus"),
  toneSelect: document.getElementById("toneSelect"),
  generateDraftBtn: document.getElementById("generateDraftBtn"),
  resetVariationBtn: document.getElementById("resetVariationBtn"),
  copyDraftBtn: document.getElementById("copyDraftBtn"),
  shortenBtn: document.getElementById("shortenBtn"),
  expandBtn: document.getElementById("expandBtn"),
  moreFormalBtn: document.getElementById("moreFormalBtn"),
  friendlierBtn: document.getElementById("friendlierBtn"),
  bulletSummaryBtn: document.getElementById("bulletSummaryBtn"),
  draftOutput: document.getElementById("draftOutput"),
  draftStatus: document.getElementById("draftStatus"),
  variationTabs: document.getElementById("variationTabs"),
  createTaskBtn: document.getElementById("createTaskBtn"),
  prepareMeetingBtn: document.getElementById("prepareMeetingBtn"),
  markWaitingBtn: document.getElementById("markWaitingBtn"),
  escalateBtn: document.getElementById("escalateBtn"),
  workflowStatusMessage: document.getElementById("workflowStatusMessage"),
  userProfileSummary: document.getElementById("userProfileSummary"),
  connectedSystemsList: document.getElementById("connectedSystemsList")
};

function assertRequiredElements() {
  const missing = Object.entries(elements)
    .filter(([, value]) => !value)
    .map(([key]) => key);

  if (missing.length) {
    console.warn("Missing DOM elements detected:", missing);
  }
}

assertRequiredElements();

function stabilizeRelationshipContext() {
  const relationshipContext = elements.relationshipContext;
  const contactSnapshot = elements.contactSnapshot;

  if (!relationshipContext || !contactSnapshot) return;

  const contactCard =
    contactSnapshot.closest(".contact-card") ||
    contactSnapshot.closest(".card") ||
    contactSnapshot.parentElement;

  if (contactCard && relationshipContext.parentElement !== contactCard) {
    contactCard.appendChild(relationshipContext);
  }

  relationshipContext.style.display = "block";
  relationshipContext.style.marginTop = "8px";
}

export function getCurrentFilters() {
  return {
    searchText: elements.searchInput?.value || "",
    risk: elements.riskFilter?.value || "all",
    urgency: elements.urgencyFilter?.value || "all",
    priority: elements.priorityFilter?.value || "all",
    sort: elements.sortSelect?.value || "smart-desc"
  };
}

export function setBadgeState(element, baseClass, label, value, modifierClass) {
  if (!element) return;
  element.className = `${baseClass} ${modifierClass}`;
  element.textContent = `${label}: ${value}`;
}

export function renderVariationTabs(onVariationSelected) {
  if (!elements.variationTabs) return;
  elements.variationTabs.innerHTML = "";

  const state = getActiveDraftState();
  if (!state) return;

  state.variations.forEach((variation, index) => {
    const button = document.createElement("button");
    button.className = `variation-tab ${index === state.selectedIndex ? "active" : ""}`;

    const edited = variation.current !== variation.original;
    button.textContent = edited ? `Variation ${index + 1} *` : `Variation ${index + 1}`;

    button.addEventListener("click", () => {
      const thread = getSelectedThread();
      if (!thread) return;

      const updatedState = selectDraftVariation(thread.id, index);
      if (!updatedState) return;

      if (elements.draftOutput) {
        elements.draftOutput.value = updatedState.variations[index].current;
      }

      renderVariationTabs(onVariationSelected);

      if (onVariationSelected) {
        onVariationSelected(index);
      }
    });

    elements.variationTabs.appendChild(button);
  });
}

export function renderTimeline(entries = []) {
  if (!elements.timelineList) return;
  elements.timelineList.innerHTML = "";

  if (!entries.length) {
    elements.timelineList.innerHTML = `<div class="empty-state">No timeline activity available.</div>`;
    return;
  }

  entries.forEach((entry) => {
    const div = document.createElement("div");
    div.className = "timeline-entry";

    div.innerHTML = `
      <div class="timeline-top">
        <span class="timeline-type ${entry.type}">${entry.type.charAt(0).toUpperCase() + entry.type.slice(1)}</span>
        <span class="timeline-date">${entry.date}</span>
      </div>
      <div class="timeline-title">${entry.title}</div>
      <div class="timeline-content">${entry.content}</div>
    `;

    elements.timelineList.appendChild(div);
  });
}

function createEmailPreview(body) {
  if (!body) return "";
  const normalized = body.replace(/\s+/g, " ").trim();
  return normalized.length > 160 ? `${normalized.slice(0, 160)}...` : normalized;
}

function getEmailUiStateSnapshot() {
  try {
    const raw = window.localStorage.getItem("copilot_email_ui_by_thread");
    return raw ? JSON.parse(raw) : {};
  } catch (error) {
    console.warn("Failed to read email UI state snapshot", error);
    return {};
  }
}

function getThreadEmailUiState(thread) {
  const existing = getEmailUiState(thread.id);

  if (existing && Array.isArray(existing.expandedIndexes)) {
    return existing;
  }

  const defaultExpandedIndex = thread.messages.length ? thread.messages.length - 1 : 0;
  const state = {
    expandedIndexes: thread.messages.length ? [defaultExpandedIndex] : []
  };

  setEmailUiState(thread.id, state);

  const snapshot = getEmailUiStateSnapshot();
  snapshot[thread.id] = state;
  persistEmailUiStateToStorage(snapshot);

  return state;
}

function setThreadEmailUiState(threadId, state) {
  setEmailUiState(threadId, state);

  const snapshot = getEmailUiStateSnapshot();
  snapshot[threadId] = state;
  persistEmailUiStateToStorage(snapshot);
}

function toggleEmailExpanded(thread, messageIndex) {
  const state = getThreadEmailUiState(thread);
  const isExpanded = state.expandedIndexes.includes(messageIndex);

  if (isExpanded) {
    state.expandedIndexes = state.expandedIndexes.filter((index) => index !== messageIndex);
  } else {
    state.expandedIndexes.push(messageIndex);
  }

  setThreadEmailUiState(thread.id, state);
  renderEmailChain(thread);
}

export function renderEmailChain(thread) {
  if (!elements.emailChainList) return;

  if (!thread || !thread.messages || !thread.messages.length) {
    elements.emailChainList.innerHTML = `<div class="empty-state">No email chain available.</div>`;
    return;
  }

  const uiState = getThreadEmailUiState(thread);
  elements.emailChainList.innerHTML = "";

  thread.messages.forEach((message, index) => {
    const isExpanded = uiState.expandedIndexes.includes(index);
    const subjectLine = `${thread.subject}${thread.messages.length > 1 ? ` (${index + 1}/${thread.messages.length})` : ""}`;

    const entry = document.createElement("div");
    entry.className = `email-entry ${isExpanded ? "expanded" : ""}`;

    entry.innerHTML = `
      <div class="email-entry-header">
        <div class="email-entry-main">
          <div class="email-subject">${subjectLine}</div>
          <div class="email-meta-row">
            <span class="mini-tag">From: ${message.from || "Unknown"}</span>
            <span class="mini-tag">Date: ${message.date || "Unknown"}</span>
          </div>
          <div class="email-preview">${createEmailPreview(message.body)}</div>
        </div>
        <span class="email-toggle-icon">${isExpanded ? "−" : "+"}</span>
      </div>
      <div class="email-entry-body">
        <div class="email-body">${message.body || ""}</div>
      </div>
    `;

    const header = entry.querySelector(".email-entry-header");
    header.addEventListener("click", () => {
      toggleEmailExpanded(thread, index);
    });

    elements.emailChainList.appendChild(entry);
  });
}

export function renderScoreBreakdown(thread) {
  if (!elements.scoreBreakdown) return;

  if (!thread) {
    elements.scoreBreakdown.innerHTML = `<div class="empty-state">No score breakdown available.</div>`;
    return;
  }

  const breakdown = getScoreBreakdown(thread);

  elements.scoreBreakdown.innerHTML = `
    <div class="breakdown-row">
      <span class="breakdown-label">Priority</span>
      <span class="breakdown-value">${breakdown.priorityScore}</span>
    </div>
    <div class="breakdown-row">
      <span class="breakdown-label">Risk</span>
      <span class="breakdown-value">${breakdown.riskScore}</span>
    </div>
    <div class="breakdown-row">
      <span class="breakdown-label">Urgency</span>
      <span class="breakdown-value">${breakdown.urgencyScore}</span>
    </div>
    <div class="breakdown-row">
      <span class="breakdown-label">Sentiment</span>
      <span class="breakdown-value">${breakdown.sentimentScore}</span>
    </div>
    <div class="breakdown-row total-row">
      <span class="breakdown-label">Total</span>
      <span class="breakdown-value">${breakdown.total}</span>
    </div>
  `;
}

export function renderRecommendedWorkflowAction(thread) {
  if (!elements.recommendedWorkflowAction) return;

  if (!thread) {
    elements.recommendedWorkflowAction.innerHTML = `<div class="empty-state">No workflow recommendation available.</div>`;
    return;
  }

  const recommendation = getWorkflowRecommendation(thread);
  const workflowState = getThreadWorkflowState(thread.id, thread);

  elements.recommendedWorkflowAction.innerHTML = `
    <div class="recommended-action-row">
      <span class="recommended-action-label">Scenario Type</span>
      <span class="workflow-pill">${recommendation.scenarioLabel}</span>
    </div>
    <div class="recommended-action-row">
      <span class="recommended-action-label">Recommended Action</span>
      <span class="workflow-pill">${recommendation.recommendedAction}</span>
    </div>
    <div class="recommended-action-row">
      <span class="recommended-action-label">Current Workflow Status</span>
      <span class="recommended-action-value">${workflowState.status}</span>
    </div>
    <div class="recommended-action-main">${recommendation.reason}</div>
  `;
}

export function renderRecommendedTasks(thread) {
  if (!elements.recommendedTasksBlock) return;

  if (!thread) {
    elements.recommendedTasksBlock.innerHTML = `<div class="empty-state">No recommended task additions available.</div>`;
    return;
  }

  const recommendation = getWorkflowRecommendation(thread);
  const workflowState = getThreadWorkflowState(thread.id, thread);
  const combinedTasks = [...recommendation.tasks, ...workflowState.addedTasks];
  const uniqueTasks = [...new Set(combinedTasks)];

  elements.recommendedTasksBlock.innerHTML = uniqueTasks.length
    ? uniqueTasks
        .map(
          (task, index) => `
            <div class="recommended-task-item">
              <span class="recommended-task-label">Item ${index + 1}</span>
              <span class="recommended-task-value">${task}</span>
            </div>
          `
        )
        .join("")
    : `<div class="empty-state">No recommended task additions available.</div>`;
}

export function renderCoordinationBlock(thread) {
  if (!elements.coordinationBlock) return;

  if (!thread) {
    elements.coordinationBlock.innerHTML = `<div class="empty-state">No coordination guidance available.</div>`;
    return;
  }

  const recommendation = getCoordinationRecommendation(thread);

  elements.coordinationBlock.innerHTML = `
    <div class="coordination-item">
      <span class="coordination-label">Coordination Type</span>
      <span class="coordination-value">${recommendation.coordinationType}</span>
    </div>
    <div class="coordination-item">
      <span class="coordination-label">Suggested Owner</span>
      <span class="coordination-value">${recommendation.owner}</span>
    </div>
    <div class="coordination-item">
      <span class="coordination-label">Partner Teams</span>
      <span class="coordination-value">${recommendation.partnerTeams}</span>
    </div>
    <div class="coordination-item">
      <span class="coordination-label">Suggested Timing</span>
      <span class="coordination-value">${recommendation.dueWindow}</span>
    </div>
    <div class="coordination-item">
      <span class="coordination-label">Customer Step</span>
      <span class="coordination-value">${recommendation.customerStep}</span>
    </div>
    <div class="coordination-item">
      <span class="coordination-label">Internal Step</span>
      <span class="coordination-value">${recommendation.internalStep}</span>
    </div>
    <div class="coordination-item">
      <span class="coordination-label">Reason</span>
      <span class="coordination-value">${recommendation.reason}</span>
    </div>
  `;
}

export function renderRecommendationBanner() {
  if (
    !elements.recommendedSubject ||
    !elements.recommendedReason ||
    !elements.recommendedScore ||
    !elements.recommendationBanner
  ) {
    return;
  }

  const visibleThreads = getFilteredAndSortedThreads(getCurrentFilters());

  if (!visibleThreads.length) {
    elements.recommendedSubject.textContent = "No recommended thread";
    elements.recommendedReason.textContent = "Adjust your filters to view available conversations.";
    elements.recommendedScore.textContent = "--";
    elements.recommendationBanner.dataset.threadId = "";
    return;
  }

  const topRecommended = getTopRecommendedThread(visibleThreads);
  elements.recommendedSubject.textContent = topRecommended.subject;
  elements.recommendedReason.textContent = getSmartScoreReason(topRecommended);
  elements.recommendedScore.textContent = topRecommended.smartScore;
  elements.recommendationBanner.dataset.threadId = topRecommended.id;
}

export function renderThreadList(onThreadSelected) {
  if (!elements.threadList || !elements.threadCount) return;

  elements.threadList.innerHTML = "";

  const filteredThreads = getFilteredAndSortedThreads(getCurrentFilters());
  elements.threadCount.textContent = `${filteredThreads.length} thread${filteredThreads.length === 1 ? "" : "s"}`;

  if (!filteredThreads.length) {
    elements.threadList.innerHTML = `<div class="empty-state">No conversations match the current filters.</div>`;
    return;
  }

  filteredThreads.forEach((thread) => {
    const sentimentClass = getSentimentClass(thread.sentiment);
    const riskClass = getLevelClass(thread.risk);
    const urgencyClass = getLevelClass(thread.urgency);
    const workflowState = getThreadWorkflowState(thread.id, thread);
    const smartScore = calculateSmartScore(thread);

    const item = document.createElement("div");
    item.className = `thread-item ${thread.id === getSelectedThreadId() ? "active" : ""}`;

    item.innerHTML = `
      <div class="thread-item-top">
        <div class="thread-item-title-wrap">
          <h4>${thread.subject}</h4>
          <div class="thread-meta">
            <span class="smart-score-badge">Smart Score: ${smartScore}</span>
            <span class="badge workflow-status">${workflowState.status}</span>
          </div>
        </div>
      </div>
      <p>${thread.preview}</p>
      <div class="thread-meta">
        <span class="badge status">${thread.status}</span>
        <span class="badge priority">${thread.priority}</span>
      </div>
      <div class="thread-signals">
        <span class="intel-badge sentiment ${sentimentClass}">Sentiment: ${thread.sentiment}</span>
        <span class="intel-badge risk ${riskClass}">Risk: ${thread.risk}</span>
        <span class="intel-badge urgency ${urgencyClass}">Urgency: ${thread.urgency}</span>
      </div>
    `;

    item.addEventListener("click", () => {
      setSelectedThreadId(thread.id);
      if (onThreadSelected) onThreadSelected(thread);
    });

    elements.threadList.appendChild(item);
  });
}

export function clearThreadDetails() {
  stabilizeRelationshipContext();

  if (elements.threadSubject) elements.threadSubject.textContent = "No matching thread";
  if (elements.summaryWhat) elements.summaryWhat.textContent = "Adjust your filters or search to see a conversation.";
  if (elements.summaryWhy) elements.summaryWhy.textContent = "No summary insight available.";
  if (elements.summaryFocus) elements.summaryFocus.textContent = "No focus recommendation available.";
  if (elements.threadStatus) elements.threadStatus.textContent = "Status";
  if (elements.threadPriority) elements.threadPriority.textContent = "Priority";
  if (elements.threadWorkflowStatus) elements.threadWorkflowStatus.textContent = "Workflow";
  if (elements.threadSentiment) elements.threadSentiment.textContent = "Sentiment: --";
  if (elements.threadRisk) elements.threadRisk.textContent = "Risk: --";
  if (elements.threadUrgency) elements.threadUrgency.textContent = "Urgency: --";
  if (elements.threadSmartScore) elements.threadSmartScore.textContent = "Smart Score: --";
  if (elements.signalSentiment) elements.signalSentiment.textContent = "Sentiment: --";
  if (elements.signalRisk) elements.signalRisk.textContent = "Risk: --";
  if (elements.signalUrgency) elements.signalUrgency.textContent = "Urgency: --";
  if (elements.signalSmartScore) elements.signalSmartScore.textContent = "Smart Score: --";
  if (elements.contactSnapshot) elements.contactSnapshot.innerHTML = `<p>No contact selected</p>`;
  if (elements.relationshipContext) elements.relationshipContext.textContent = "No relationship context available.";
  if (elements.followUp) elements.followUp.textContent = "No follow-up recommendation available.";
  if (elements.actionItems) elements.actionItems.innerHTML = "";
  if (elements.emailChainList) elements.emailChainList.innerHTML = `<div class="empty-state">No email chain available.</div>`;
  if (elements.timelineList) elements.timelineList.innerHTML = `<div class="empty-state">No timeline activity available.</div>`;
  if (elements.scoreBreakdown) elements.scoreBreakdown.innerHTML = `<div class="empty-state">No score breakdown available.</div>`;
  if (elements.recommendedWorkflowAction) elements.recommendedWorkflowAction.innerHTML = `<div class="empty-state">No workflow recommendation available.</div>`;
  if (elements.recommendedTasksBlock) elements.recommendedTasksBlock.innerHTML = `<div class="empty-state">No recommended task additions available.</div>`;
  if (elements.coordinationBlock) elements.coordinationBlock.innerHTML = `<div class="empty-state">No coordination guidance available.</div>`;
  if (elements.messageCount) elements.messageCount.textContent = "0 messages";
  if (elements.privateNotes) elements.privateNotes.value = "";
  if (elements.draftOutput) elements.draftOutput.value = "";
  if (elements.variationTabs) elements.variationTabs.innerHTML = "";
  if (elements.workflowStatusMessage) elements.workflowStatusMessage.textContent = "";
  if (elements.draftStatus) elements.draftStatus.textContent = "Select a visible thread and generate drafts";
  if (elements.saveStatus) elements.saveStatus.textContent = "";
}

export function renderThreadDetails(thread, options = {}) {
  if (!thread) return;

  stabilizeRelationshipContext();

  const sentimentClass = getSentimentClass(thread.sentiment);
  const riskClass = getLevelClass(thread.risk);
  const urgencyClass = getLevelClass(thread.urgency);
  const smartScore = calculateSmartScore(thread);
  const workflowState = getThreadWorkflowState(thread.id, thread);
  const combinedTimeline = [...workflowState.actionLog, ...(thread.timeline || [])];
  const insights = buildSummaryInsights(thread);

  if (elements.threadSubject) elements.threadSubject.textContent = thread.subject;
  if (elements.summaryWhat) elements.summaryWhat.textContent = insights.what;
  if (elements.summaryWhy) elements.summaryWhy.textContent = insights.why;
  if (elements.summaryFocus) elements.summaryFocus.textContent = insights.focus;
  if (elements.threadStatus) elements.threadStatus.textContent = thread.status;
  if (elements.threadPriority) elements.threadPriority.textContent = `${thread.priority} Priority`;
  if (elements.threadWorkflowStatus) elements.threadWorkflowStatus.textContent = workflowState.status;
  if (elements.threadSmartScore) elements.threadSmartScore.textContent = `Smart Score: ${smartScore}`;
  if (elements.signalSmartScore) elements.signalSmartScore.textContent = `Smart Score: ${smartScore}`;
  if (elements.messageCount) {
    elements.messageCount.textContent = `${thread.messages.length} message${thread.messages.length === 1 ? "" : "s"}`;
  }

  setBadgeState(elements.threadSentiment, "intel-badge sentiment", "Sentiment", thread.sentiment, sentimentClass);
  setBadgeState(elements.threadRisk, "intel-badge risk", "Risk", thread.risk, riskClass);
  setBadgeState(elements.threadUrgency, "intel-badge urgency", "Urgency", thread.urgency, urgencyClass);

  setBadgeState(elements.signalSentiment, "intel-badge sentiment", "Sentiment", thread.sentiment, sentimentClass);
  setBadgeState(elements.signalRisk, "intel-badge risk", "Risk", thread.risk, riskClass);
  setBadgeState(elements.signalUrgency, "intel-badge urgency", "Urgency", thread.urgency, urgencyClass);

  if (elements.contactSnapshot) {
    elements.contactSnapshot.innerHTML = `
      <p><strong>${thread.contact.name}</strong></p>
      <p>${thread.contact.role}</p>
      <p>${thread.contact.company}</p>
      <p>${thread.contact.email}</p>
    `;
  }

  if (elements.relationshipContext) elements.relationshipContext.textContent = thread.relationshipContext;
  if (elements.followUp) elements.followUp.textContent = thread.followUp;

  if (elements.actionItems) {
    elements.actionItems.innerHTML = "";
    (thread.actionItems || []).forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      elements.actionItems.appendChild(li);
    });
  }

  renderTimeline(combinedTimeline);
  renderEmailChain(thread);
  renderScoreBreakdown(thread);
  renderRecommendedWorkflowAction(thread);
  renderRecommendedTasks(thread);
  renderCoordinationBlock(thread);

  if (elements.privateNotes) {
    const notesByThread = loadNotesFromStorage();
    elements.privateNotes.value = notesByThread[thread.id] || "";
  }

  const existingDraftState = getDraftState(String(thread.id)) || getDraftState(thread.id);
  if (existingDraftState) {
    if (elements.toneSelect) elements.toneSelect.value = existingDraftState.tone;
    if (elements.draftOutput) {
      elements.draftOutput.value =
        existingDraftState.variations[existingDraftState.selectedIndex]?.current || "";
    }
    renderVariationTabs(options.onVariationSelected);
    if (elements.draftStatus) {
      elements.draftStatus.textContent = "Restored saved draft edits for this thread";
    }
  } else {
    if (elements.draftOutput) elements.draftOutput.value = "";
    if (elements.variationTabs) elements.variationTabs.innerHTML = "";
    if (elements.draftStatus) elements.draftStatus.textContent = "Select a tone and generate drafts";
  }

  if (elements.saveStatus) elements.saveStatus.textContent = "";
}

export function ensureValidSelection(onVariationSelected) {
  const visibleThreads = getFilteredAndSortedThreads(getCurrentFilters());
  const selectedStillVisible = visibleThreads.some((thread) => thread.id === getSelectedThreadId());

  if (!visibleThreads.length) {
    clearThreadDetails();
    renderRecommendationBanner();
    return null;
  }

  if (!selectedStillVisible) {
    setSelectedThreadId(visibleThreads[0].id);
  }

  const selectedThread = getSelectedThread();
  if (!selectedThread) {
    clearThreadDetails();
    renderRecommendationBanner();
    return null;
  }

  renderThreadDetails(selectedThread, { onVariationSelected });
  renderRecommendationBanner();

  return selectedThread;
}

export function renderUserProfileSummary(profile) {
  if (!elements.userProfileSummary) return;

  if (!profile?.user) {
    elements.userProfileSummary.innerHTML = `<div class="empty-state">No profile loaded.</div>`;
    return;
  }

  elements.userProfileSummary.innerHTML = `
    <div class="profile-name">${profile.user.name || "Unknown user"}</div>
    <div class="profile-meta">${profile.user.role || ""}</div>
    <div class="profile-meta">${profile.user.email || ""}</div>
  `;
}

export function renderConnectedSystems(connectedSystems, onSystemAction) {
  if (!elements.connectedSystemsList) return;

  const entries = Object.entries(connectedSystems || {});

  if (!entries.length) {
    elements.connectedSystemsList.innerHTML = `<div class="empty-state">No systems registered.</div>`;
    return;
  }

  elements.connectedSystemsList.innerHTML = entries
    .map(([key, system]) => {
      const connectionLabel = system.connected ? "Connected" : "Not connected";
      const actionLabel = system.connected ? "Disconnect" : "Connect";

      return `
        <div class="connected-system-item">
          <div class="connected-system-top">
            <div>
              <div class="connected-system-name">${system.label || key}</div>
              <div class="connected-system-meta">${system.mode || "unknown"} mode</div>
            </div>
            <span class="status-pill ${system.connected ? "status-on" : "status-off"}">
              ${connectionLabel}
            </span>
          </div>
          <div class="connected-system-meta">
            Last sync: ${system.lastSyncAt || "Not yet synced"}
          </div>
          <div class="connected-system-actions">
            <button
              class="secondary-btn"
              type="button"
              data-system-action="${actionLabel.toLowerCase()}"
              data-system-key="${key}"
            >
              ${actionLabel}
            </button>
          </div>
        </div>
      `;
    })
    .join("");

  elements.connectedSystemsList.querySelectorAll("[data-system-action]").forEach((button) => {
    button.addEventListener("click", () => {
      const systemKey = button.getAttribute("data-system-key");
      const action = button.getAttribute("data-system-action");

      if (onSystemAction) {
        onSystemAction(systemKey, action);
      }
    });
  });
}