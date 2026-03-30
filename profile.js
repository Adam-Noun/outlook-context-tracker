import { getProfileState, setProfileState } from "./state.js";
import { persistProfileStateToStorage } from "./storage.js";

export function getDefaultProfileState() {
  return {
    user: {
      id: "pilot-user-1",
      name: "Demo User",
      email: "demo@example.com",
      role: "Customer Success Manager"
    },
    preferences: {
      defaultTone: "professional",
      defaultSort: "smart-desc",
      compactMode: false,
      locale: "en-US",
      timezone: "local",
      connectedSystemsExpanded: true
    }
  };
}

export function ensureProfileState() {
  const current = getProfileState();
  if (current && typeof current === "object") {
    return current;
  }

  const fallback = getDefaultProfileState();
  setProfileState(fallback);
  persistProfileStateToStorage(fallback);
  return fallback;
}

export function getUserProfile() {
  const profileState = ensureProfileState();
  return profileState.user || null;
}

export function getUserPreferences() {
  const profileState = ensureProfileState();
  return profileState.preferences || {};
}

export function getPreference(key, fallbackValue = null) {
  const preferences = getUserPreferences();
  return Object.prototype.hasOwnProperty.call(preferences, key)
    ? preferences[key]
    : fallbackValue;
}

export function getDefaultTonePreference() {
  return getPreference("defaultTone", "professional");
}

export function getDefaultSortPreference() {
  return getPreference("defaultSort", "smart-desc");
}

export function updateUserProfile(updates = {}) {
  const current = ensureProfileState();

  const nextState = {
    ...current,
    user: {
      ...(current.user || {}),
      ...(updates || {})
    }
  };

  setProfileState(nextState);
  persistProfileStateToStorage(nextState);
  return nextState;
}

export function updateUserPreference(key, value) {
  const current = ensureProfileState();

  const nextState = {
    ...current,
    preferences: {
      ...(current.preferences || {}),
      [key]: value
    }
  };

  setProfileState(nextState);
  persistProfileStateToStorage(nextState);
  return nextState;
}

export function updateUserPreferences(updates = {}) {
  const current = ensureProfileState();

  const nextState = {
    ...current,
    preferences: {
      ...(current.preferences || {}),
      ...(updates || {})
    }
  };

  setProfileState(nextState);
  persistProfileStateToStorage(nextState);
  return nextState;
}

export function toggleConnectedSystemsExpanded() {
  const currentValue = !!getPreference("connectedSystemsExpanded", true);
  return updateUserPreference("connectedSystemsExpanded", !currentValue);
}