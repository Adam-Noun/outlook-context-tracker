export const appState = {
  threads: [],
  selectedThreadId: null,
  draftsByThread: {},
  workflowByThread: {},
  emailUiByThread: {},
  profile: {
    preferences: {}
  },
  connectedSystems: {}
};

export function setThreads(threads) {
  appState.threads = Array.isArray(threads) ? threads : [];
  return appState.threads;
}

export function getThreads() {
  return appState.threads;
}

export function setSelectedThreadId(threadId) {
  appState.selectedThreadId = threadId || null;
  return appState.selectedThreadId;
}

export function getSelectedThreadId() {
  return appState.selectedThreadId;
}

export function getSelectedThread() {
  return (
    appState.threads.find((thread) => String(thread.id) === String(appState.selectedThreadId)) ||
    null
  );
}

export function setDraftState(threadId, draftState) {
  if (threadId == null) return null;
  appState.draftsByThread[threadId] = draftState || {};
  return appState.draftsByThread[threadId];
}

export function getDraftState(threadId) {
  return appState.draftsByThread[threadId] || null;
}

export function setWorkflowState(threadId, workflowState) {
  if (threadId == null) return null;
  appState.workflowByThread[threadId] = workflowState || {};
  return appState.workflowByThread[threadId];
}

export function getWorkflowState(threadId) {
  return appState.workflowByThread[threadId] || null;
}

export function setEmailUiState(threadId, uiState) {
  if (threadId == null) return null;
  appState.emailUiByThread[threadId] = uiState || {};
  return appState.emailUiByThread[threadId];
}

export function getEmailUiState(threadId) {
  return appState.emailUiByThread[threadId] || null;
}

export function setProfileState(profileState) {
  appState.profile = {
    preferences: {},
    ...(profileState || {})
  };

  if (!appState.profile.preferences || typeof appState.profile.preferences !== "object") {
    appState.profile.preferences = {};
  }

  return appState.profile;
}

export function getProfileState() {
  return appState.profile;
}

export function setConnectedSystemsState(connectedSystemsState) {
  appState.connectedSystems =
    connectedSystemsState && typeof connectedSystemsState === "object"
      ? connectedSystemsState
      : {};

  return appState.connectedSystems;
}

export function getConnectedSystemsState() {
  return appState.connectedSystems;
}

/* Backward-compatible aliases */

export function getDraftStateByThread(threadId) {
  return getDraftState(threadId);
}

export function setDraftStateByThread(threadId, draftState) {
  return setDraftState(threadId, draftState);
}

export function getThreadDraftState(threadId) {
  return getDraftState(threadId);
}

export function setThreadDraftState(threadId, draftState) {
  return setDraftState(threadId, draftState);
}

export function getWorkflowStateByThread(threadId) {
  return getWorkflowState(threadId);
}

export function setWorkflowStateByThread(threadId, workflowState) {
  return setWorkflowState(threadId, workflowState);
}

export function getEmailUiStateByThread() {
  return appState.emailUiByThread;
}

export function setEmailUiStateByThread(threadId, uiState) {
  return setEmailUiState(threadId, uiState);
}