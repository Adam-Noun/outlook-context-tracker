import { createOutlookAdapter } from "./adapters/outlookAdapter.js";
import { createCalendarTaskAdapter } from "./adapters/calendarTaskAdapter.js";
import { createCrmAdapter } from "./adapters/crmAdapter.js";
import {
  getConnectedSystemsState,
  setConnectedSystemsState
} from "./state.js";
import {
  loadConnectedSystemsStateFromStorage,
  persistConnectedSystemsStateToStorage
} from "./storage.js";

function createAdapters() {
  return {
    outlook: createOutlookAdapter(),
    calendarTask: createCalendarTaskAdapter(),
    crm: createCrmAdapter()
  };
}

const adapters = createAdapters();

function normalizePersistedSystemsMap(raw) {
  if (!raw || typeof raw !== "object") return {};

  const normalized = {};

  Object.keys(raw).forEach((key) => {
    const value = raw[key];
    if (!value || typeof value !== "object") return;

    normalized[key] = {
      connected: !!value.connected,
      lastSyncAt: value.lastSyncAt || null
    };
  });

  return normalized;
}

export function initializeAdapterRegistry() {
  const persisted =
    normalizePersistedSystemsMap(loadConnectedSystemsStateFromStorage());

  Object.values(adapters).forEach((adapter) => {
    const saved = persisted[adapter.id];
    if (!saved) return;

    const currentStatus = adapter.getStatus();
    const nextStatus = {
      ...currentStatus,
      connected: saved.connected,
      lastSyncAt: saved.lastSyncAt
    };

    if (typeof adapter.__applyPersistedStatus === "function") {
      adapter.__applyPersistedStatus(nextStatus);
    } else {
      if (saved.connected) {
        adapter.connect();
      } else {
        adapter.disconnect();
      }

      if (saved.lastSyncAt) {
        const current = adapter.getStatus();
        const patched = {
          ...current,
          lastSyncAt: saved.lastSyncAt
        };

        if (typeof adapter.__applyPersistedStatus === "function") {
          adapter.__applyPersistedStatus(patched);
        }
      }
    }
  });

  const snapshot = getConnectedSystemsSnapshot();
  setConnectedSystemsState(snapshot);
  persistConnectedSystemsStateToStorage(snapshot);
  return snapshot;
}

export function getAdapters() {
  return adapters;
}

export function getAdapterById(adapterId) {
  return (
    Object.values(adapters).find((adapter) => adapter.id === adapterId) || null
  );
}

export function getConnectedSystemsSnapshot() {
  const snapshot = {};

  Object.values(adapters).forEach((adapter) => {
    snapshot[adapter.id] = adapter.getStatus();
  });

  return snapshot;
}

function syncRegistryStateToStore() {
  const snapshot = getConnectedSystemsSnapshot();
  setConnectedSystemsState(snapshot);
  persistConnectedSystemsStateToStorage(snapshot);
  return snapshot;
}

export async function connectAdapter(adapterId) {
  const adapter = getAdapterById(adapterId);
  if (!adapter) {
    throw new Error(`Unknown adapter: ${adapterId}`);
  }

  await adapter.connect();
  return syncRegistryStateToStore();
}

export async function disconnectAdapter(adapterId) {
  const adapter = getAdapterById(adapterId);
  if (!adapter) {
    throw new Error(`Unknown adapter: ${adapterId}`);
  }

  await adapter.disconnect();
  return syncRegistryStateToStore();
}

export async function syncAdapter(adapterId) {
  const adapter = getAdapterById(adapterId);
  if (!adapter) {
    throw new Error(`Unknown adapter: ${adapterId}`);
  }

  await adapter.sync();
  return syncRegistryStateToStore();
}

export async function syncAllAdapters() {
  await Promise.all(
    Object.values(adapters).map((adapter) => adapter.sync())
  );

  return syncRegistryStateToStore();
}

export function getConnectedSystemsStateOrSnapshot() {
  return getConnectedSystemsState() || getConnectedSystemsSnapshot();
}