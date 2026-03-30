const NOTES_KEY = "copilot_notes_by_thread";
const DRAFTS_KEY = "copilot_drafts_by_thread";
const WORKFLOW_KEY = "copilot_workflow_by_thread";
const EMAIL_UI_KEY = "copilot_email_ui_by_thread";
const PROFILE_KEY = "copilot_profile";
const CONNECTED_SYSTEMS_KEY = "copilot_connected_systems";

function safeLoadJson(key, fallbackValue) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallbackValue;
  } catch (error) {
    console.warn(`Failed to load localStorage key: ${key}`, error);
    return fallbackValue;
  }
}

function safeSaveJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.warn(`Failed to save localStorage key: ${key}`, error);
    return false;
  }
}

/* Base API */

export function loadNotesFromStorage() {
  return safeLoadJson(NOTES_KEY, {});
}

export function persistNotesToStorage(notesByThread) {
  return safeSaveJson(NOTES_KEY, notesByThread || {});
}

export function loadDraftsFromStorage() {
  return safeLoadJson(DRAFTS_KEY, {});
}

export function persistDraftsToStorage(draftsByThread) {
  return safeSaveJson(DRAFTS_KEY, draftsByThread || {});
}

export function loadWorkflowFromStorage() {
  return safeLoadJson(WORKFLOW_KEY, {});
}

export function persistWorkflowToStorage(workflowByThread) {
  return safeSaveJson(WORKFLOW_KEY, workflowByThread || {});
}

export function loadEmailUiStateFromStorage() {
  return safeLoadJson(EMAIL_UI_KEY, {});
}

export function persistEmailUiStateToStorage(emailUiByThread) {
  return safeSaveJson(EMAIL_UI_KEY, emailUiByThread || {});
}

export function loadProfileFromStorage() {
  return safeLoadJson(PROFILE_KEY, {
    preferences: {}
  });
}

export function persistProfileToStorage(profileState) {
  return safeSaveJson(PROFILE_KEY, profileState || { preferences: {} });
}

export function loadConnectedSystemsFromStorage() {
  return safeLoadJson(CONNECTED_SYSTEMS_KEY, {});
}

export function persistConnectedSystemsToStorage(connectedSystemsState) {
  return safeSaveJson(CONNECTED_SYSTEMS_KEY, connectedSystemsState || {});
}

/* Backward-compatible aliases */

/* Notes */
export function getStoredNotes() {
  return loadNotesFromStorage();
}

export function saveStoredNotes(notesByThread) {
  return persistNotesToStorage(notesByThread);
}

/* Drafts */
export function loadDraftStateFromStorage() {
  return loadDraftsFromStorage();
}

export function persistDraftStateToStorage(draftsByThread) {
  return persistDraftsToStorage(draftsByThread);
}

export function getStoredDrafts() {
  return loadDraftsFromStorage();
}

export function saveStoredDrafts(draftsByThread) {
  return persistDraftsToStorage(draftsByThread);
}

/* Workflow */
export function loadWorkflowStateFromStorage() {
  return loadWorkflowFromStorage();
}

export function persistWorkflowStateToStorage(workflowByThread) {
  return persistWorkflowToStorage(workflowByThread);
}

export function getStoredWorkflow() {
  return loadWorkflowFromStorage();
}

export function saveStoredWorkflow(workflowByThread) {
  return persistWorkflowToStorage(workflowByThread);
}

/* Email UI */
export function getStoredEmailUiState() {
  return loadEmailUiStateFromStorage();
}

export function saveStoredEmailUiState(emailUiByThread) {
  return persistEmailUiStateToStorage(emailUiByThread);
}

/* Profile */
export function getStoredProfile() {
  return loadProfileFromStorage();
}

export function saveStoredProfile(profileState) {
  return persistProfileToStorage(profileState);
}

export function loadProfileStateFromStorage() {
  return loadProfileFromStorage();
}

export function persistProfileStateToStorage(profileState) {
  return persistProfileToStorage(profileState);
}

/* Connected systems */
export function getStoredConnectedSystems() {
  return loadConnectedSystemsFromStorage();
}

export function saveStoredConnectedSystems(connectedSystemsState) {
  return persistConnectedSystemsToStorage(connectedSystemsState);
}

export function loadConnectedSystemsStateFromStorage() {
  return loadConnectedSystemsFromStorage();
}

export function persistConnectedSystemsStateToStorage(connectedSystemsState) {
  return persistConnectedSystemsToStorage(connectedSystemsState);
}