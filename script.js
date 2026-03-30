import {
  appState,
  getSelectedThread,
  setSelectedThreadId,
  setThreads,
  setDraftState,
  setWorkflowState,
  setEmailUiState
} from "./state.js";
import {
  loadNotesFromStorage,
  persistNotesToStorage,
  loadDraftsFromStorage,
  loadWorkflowFromStorage,
  loadEmailUiStateFromStorage
} from "./storage.js";
import {
  initializeDraftStateForThread,
  resetCurrentVariation,
  saveCurrentComposerToState,
  shortenText,
  expandText,
  makeMoreFormal,
  makeFriendlier,
  insertBulletSummary,
  updateActiveVariationContent
} from "./drafts.js";
import { applyWorkflowAction } from "./workflow.js";
import {
  elements,
  renderThreadList,
  renderThreadDetails,
  renderRecommendationBanner,
  clearThreadDetails,
  ensureValidSelection,
  getCurrentFilters,
  renderVariationTabs,
  renderConnectedSystems,
  renderUserProfileSummary
} from "./render.js";
import { getFilteredAndSortedThreads } from "./filters.js";
import {
  initializeShell,
  getShellSnapshot,
  connectSystem,
  disconnectSystem
} from "./shell.js";

let appInitialized = false;

async function loadThreadsFromDataFile() {
  const response = await fetch("./data.json");
  if (!response.ok) {
    throw new Error(`Failed to load data.json: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();

  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.threads)) {
    return data.threads;
  }

  return [];
}

function hydratePersistedState() {
  const draftsByThread = loadDraftsFromStorage();
  const workflowByThread = loadWorkflowFromStorage();
  const emailUiByThread = loadEmailUiStateFromStorage();

  Object.entries(draftsByThread).forEach(([threadId, draftState]) => {
    setDraftState(threadId, draftState);
  });

  Object.entries(workflowByThread).forEach(([threadId, workflowState]) => {
    setWorkflowState(threadId, workflowState);
  });

  Object.entries(emailUiByThread).forEach(([threadId, uiState]) => {
    setEmailUiState(threadId, uiState);
  });
}

function getFirstVisibleThread() {
  const visibleThreads = getFilteredAndSortedThreads(getCurrentFilters());
  return visibleThreads.length ? visibleThreads[0] : null;
}

function refreshShellUi() {
  const shell = getShellSnapshot();
  renderUserProfileSummary(shell.profile);
  renderConnectedSystems(shell.connectedSystems, handleConnectedSystemAction);
}

function refreshVisibleUi(options = {}) {
  renderThreadList(handleThreadSelected);

  const selectedThread = ensureValidSelection(handleVariationSelected);

  if (!selectedThread && options.clearWhenEmpty !== false) {
    clearThreadDetails();
  }

  if (options.preserveStatusMessage === false && elements.workflowStatusMessage) {
    elements.workflowStatusMessage.textContent = "";
  }

  refreshShellUi();
}

function handleThreadSelected(thread = null, skipListRefresh = false) {
  const selectedThread = thread || getSelectedThread();

  if (!selectedThread) {
    clearThreadDetails();
    renderRecommendationBanner();
    refreshShellUi();
    return;
  }

  if (!skipListRefresh) {
    renderThreadList(handleThreadSelected);
  }

  renderThreadDetails(selectedThread, {
    onVariationSelected: handleVariationSelected,
    getStoredNotes: (threadId) => {
      const notesByThread = loadNotesFromStorage();
      return notesByThread[threadId] || "";
    }
  });

  renderRecommendationBanner();
  refreshShellUi();
}

function handleVariationSelected() {
  renderVariationTabs(handleVariationSelected);
}

function initializeAppSelection() {
  const firstVisibleThread = getFirstVisibleThread();

  if (!firstVisibleThread) {
    clearThreadDetails();
    renderRecommendationBanner();
    refreshShellUi();
    return;
  }

  setSelectedThreadId(firstVisibleThread.id);
  handleThreadSelected(firstVisibleThread, true);
}

function bindFilterEvents() {
  const filterInputs = [
    elements.searchInput,
    elements.riskFilter,
    elements.urgencyFilter,
    elements.priorityFilter,
    elements.sortSelect
  ];

  filterInputs.forEach((input) => {
    if (!input) return;

    input.addEventListener("input", () => {
      refreshVisibleUi({ preserveStatusMessage: false });
    });

    input.addEventListener("change", () => {
      refreshVisibleUi({ preserveStatusMessage: false });
    });
  });

  if (elements.clearFiltersBtn) {
    elements.clearFiltersBtn.addEventListener("click", () => {
      if (elements.searchInput) elements.searchInput.value = "";
      if (elements.riskFilter) elements.riskFilter.value = "all";
      if (elements.urgencyFilter) elements.urgencyFilter.value = "all";
      if (elements.priorityFilter) elements.priorityFilter.value = "all";
      if (elements.sortSelect) elements.sortSelect.value = "smart-desc";
      refreshVisibleUi({ preserveStatusMessage: false });
    });
  }

  if (elements.recommendationBanner) {
    elements.recommendationBanner.addEventListener("click", () => {
      const visibleThreads = getFilteredAndSortedThreads(getCurrentFilters());
      if (!visibleThreads.length) return;

      const recommendedId = elements.recommendationBanner.dataset.threadId;
      const recommendedThread = visibleThreads.find(
        (thread) => String(thread.id) === String(recommendedId)
      );

      if (!recommendedThread) return;

      setSelectedThreadId(recommendedThread.id);
      handleThreadSelected(recommendedThread);
    });
  }
}

function bindNotesEvents() {
  if (!elements.saveNotesBtn || !elements.privateNotes) return;

  elements.saveNotesBtn.addEventListener("click", () => {
    const thread = getSelectedThread();
    if (!thread) return;

    const notesByThread = loadNotesFromStorage();
    notesByThread[thread.id] = elements.privateNotes.value || "";
    persistNotesToStorage(notesByThread);

    if (elements.saveStatus) {
      elements.saveStatus.textContent = "Notes saved";
    }
  });
}

function bindWorkflowEvents() {
  const workflowButtons = [
    { element: elements.createTaskBtn, action: "task" },
    { element: elements.prepareMeetingBtn, action: "meeting" },
    { element: elements.markWaitingBtn, action: "waiting" },
    { element: elements.escalateBtn, action: "escalate" }
  ];

  workflowButtons.forEach(({ element, action }) => {
    if (!element) return;

    element.addEventListener("click", () => {
      const result = applyWorkflowAction(action);
      if (!result) return;

      if (elements.workflowStatusMessage) {
        elements.workflowStatusMessage.textContent = result.statusMessage;
      }

      handleThreadSelected(result.thread, true);
      renderThreadList(handleThreadSelected);
      renderRecommendationBanner();
      refreshShellUi();
    });
  });
}

function bindDraftEvents() {
  if (elements.generateDraftBtn) {
    elements.generateDraftBtn.addEventListener("click", () => {
      const thread = getSelectedThread();
      if (!thread) return;

      const tone = elements.toneSelect ? elements.toneSelect.value : "professional";
      const draftState = initializeDraftStateForThread(thread, tone);

      if (elements.draftOutput) {
        elements.draftOutput.value =
          draftState.variations[draftState.selectedIndex]?.current || "";
      }

      renderVariationTabs(handleVariationSelected);

      if (elements.draftStatus) {
        elements.draftStatus.textContent = "Generated 3 draft variations";
      }
    });
  }

  if (elements.resetVariationBtn) {
    elements.resetVariationBtn.addEventListener("click", () => {
      const resetResult = resetCurrentVariation();
      if (!resetResult) return;

      if (elements.draftOutput) {
        elements.draftOutput.value = resetResult.text;
      }

      renderVariationTabs(handleVariationSelected);

      if (elements.draftStatus) {
        elements.draftStatus.textContent = "Current variation reset";
      }
    });
  }

  if (elements.copyDraftBtn) {
    elements.copyDraftBtn.addEventListener("click", async () => {
      const text = elements.draftOutput?.value || "";
      if (!text.trim()) return;

      try {
        await navigator.clipboard.writeText(text);
        if (elements.draftStatus) {
          elements.draftStatus.textContent = "Draft copied to clipboard";
        }
      } catch (error) {
        if (elements.draftStatus) {
          elements.draftStatus.textContent = "Unable to copy draft";
        }
      }
    });
  }

  if (elements.draftOutput) {
    elements.draftOutput.addEventListener("input", () => {
      const text = elements.draftOutput.value || "";
      saveCurrentComposerToState(text);
      renderVariationTabs(handleVariationSelected);
    });
  }

  const transformButtons = [
    {
      element: elements.shortenBtn,
      transform: (text) => shortenText(text),
      status: "Draft shortened"
    },
    {
      element: elements.expandBtn,
      transform: (text) => expandText(text),
      status: "Draft expanded"
    },
    {
      element: elements.moreFormalBtn,
      transform: (text) => makeMoreFormal(text),
      status: "Tone adjusted to more formal"
    },
    {
      element: elements.friendlierBtn,
      transform: (text) => makeFriendlier(text),
      status: "Tone adjusted to friendlier"
    },
    {
      element: elements.bulletSummaryBtn,
      transform: (text) => {
        const thread = getSelectedThread();
        return thread ? insertBulletSummary(text, thread) : text;
      },
      status: "Bullet summary inserted"
    }
  ];

  transformButtons.forEach(({ element, transform, status }) => {
    if (!element) return;

    element.addEventListener("click", () => {
      const currentText = elements.draftOutput?.value || "";
      const updatedText = transform(currentText);

      if (elements.draftOutput) {
        elements.draftOutput.value = updatedText;
      }

      updateActiveVariationContent(updatedText);
      renderVariationTabs(handleVariationSelected);

      if (elements.draftStatus) {
        elements.draftStatus.textContent = status;
      }
    });
  });

  if (elements.toneSelect) {
    elements.toneSelect.addEventListener("change", () => {
      const thread = getSelectedThread();
      if (!thread) return;

      const tone = elements.toneSelect.value;
      const draftState = initializeDraftStateForThread(thread, tone);

      if (elements.draftOutput) {
        elements.draftOutput.value =
          draftState.variations[draftState.selectedIndex]?.current || "";
      }

      renderVariationTabs(handleVariationSelected);

      if (elements.draftStatus) {
        elements.draftStatus.textContent = "Drafts regenerated for new tone";
      }
    });
  }
}

async function handleConnectedSystemAction(systemKey, action) {
  if (action === "connect") {
    await connectSystem(systemKey);
  } else if (action === "disconnect") {
    await disconnectSystem(systemKey);
  }

  refreshShellUi();
}

async function bootstrapApp() {
  if (appInitialized) return;
  appInitialized = true;

  try {
    hydratePersistedState();
    initializeShell();

    const threads = await loadThreadsFromDataFile();
    setThreads(threads);

    initializeAppSelection();
    bindFilterEvents();
    bindNotesEvents();
    bindWorkflowEvents();
    bindDraftEvents();
    refreshVisibleUi({ preserveStatusMessage: true, clearWhenEmpty: true });
  } catch (error) {
    console.error("Failed to initialize app:", error);
    clearThreadDetails();

    if (elements.threadList) {
      elements.threadList.innerHTML =
        `<div class="empty-state">Unable to load conversation data.</div>`;
    }
  }
}

bootstrapApp();