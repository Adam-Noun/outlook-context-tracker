import {
  setThreads,
  setProfileState,
  setConnectedSystemsState
} from "./state.js";

import {
  loadProfileStateFromStorage,
  persistProfileStateToStorage
} from "./storage.js";

import { createAdapterRegistry, buildInitialConnectedSystemsState } from "./adapterRegistry.js";

function getDefaultProfileState() {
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

export async function loadThreadsFromDataFile() {
  const response = await fetch("./data.json");
  if (!response.ok) {
    throw new Error(`Failed to load data.json: ${response.status}`);
  }

  const data = await response.json();
  return Array.isArray(data) ? data : [];
}

export async function initializeApplication() {
  const startup = {
    ok: true,
    warnings: [],
    adapters: null
  };

  const savedProfile = loadProfileStateFromStorage();
  const profileState = savedProfile || getDefaultProfileState();

  setProfileState(profileState);
  persistProfileStateToStorage(profileState);

  const adapterRegistry = createAdapterRegistry();
  const connectedSystemsState = buildInitialConnectedSystemsState(adapterRegistry);

  setConnectedSystemsState(connectedSystemsState);

  try {
    const threads = await loadThreadsFromDataFile();
    setThreads(threads);
  } catch (error) {
    startup.ok = false;
    startup.warnings.push(`Conversation data failed to load: ${error.message}`);
    throw error;
  }

  startup.adapters = adapterRegistry;
  return startup;
}