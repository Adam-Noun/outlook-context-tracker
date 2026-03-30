import {
  getConnectedSystemsState,
  setConnectedSystemsState
} from "./state.js";

import {
  loadConnectedSystemsFromStorage,
  persistConnectedSystemsToStorage
} from "./storage.js";

function normalizeSystemsMap(value) {
  return value && typeof value === "object" ? value : {};
}

function buildShellSnapshot() {
  const connectedSystems = normalizeSystemsMap(getConnectedSystemsState());

  return {
    connectedSystems,
    connectedCount: Object.values(connectedSystems).filter(
      (system) => system && system.connected
    ).length
  };
}

export function initializeShell() {
  const stored = loadConnectedSystemsFromStorage();
  setConnectedSystemsState(normalizeSystemsMap(stored));
  return buildShellSnapshot();
}

export function hydrateConnectedSystems() {
  return initializeShell();
}

export function getConnectedSystems() {
  return getConnectedSystemsState();
}

export function getShellSnapshot() {
  return buildShellSnapshot();
}

export function persistConnectedSystems() {
  const current = normalizeSystemsMap(getConnectedSystemsState());
  persistConnectedSystemsToStorage(current);
  return current;
}

export function isSystemConnected(systemName) {
  const systems = normalizeSystemsMap(getConnectedSystemsState());
  return Boolean(systems?.[systemName]?.connected);
}

export function setSystemConnection(systemName, connected, details = {}) {
  if (!systemName) return null;

  const current = normalizeSystemsMap(getConnectedSystemsState());
  const next = {
    ...current,
    [systemName]: {
      ...(current[systemName] || {}),
      ...details,
      connected: Boolean(connected)
    }
  };

  setConnectedSystemsState(next);
  persistConnectedSystemsToStorage(next);
  return next[systemName];
}

export function updateConnectedSystem(systemName, updates = {}) {
  if (!systemName) return null;

  const current = normalizeSystemsMap(getConnectedSystemsState());
  const next = {
    ...current,
    [systemName]: {
      ...(current[systemName] || {}),
      ...updates
    }
  };

  setConnectedSystemsState(next);
  persistConnectedSystemsToStorage(next);
  return next[systemName];
}

export function connectSystem(systemName, details = {}) {
  return setSystemConnection(systemName, true, details);
}

export function disconnectSystem(systemName, details = {}) {
  return setSystemConnection(systemName, false, details);
}

export function toggleSystemConnection(systemName, details = {}) {
  return setSystemConnection(systemName, !isSystemConnected(systemName), details);
}