function createBaseStatus() {
  return {
    system: "outlook",
    label: "Microsoft Outlook",
    connected: false,
    available: true,
    mode: "mock",
    lastSyncAt: null,
    capabilities: {
      readThreads: false,
      createDrafts: false,
      updateDrafts: false,
      openDeepLinks: false
    }
  };
}

export function createOutlookAdapter() {
  let status = createBaseStatus();

  return {
    id: "outlook",
    label: "Microsoft Outlook",

    getStatus() {
      return { ...status };
    },

    __applyPersistedStatus(nextStatus = {}) {
      status = {
        ...status,
        ...(nextStatus || {})
      };
      return this.getStatus();
    },

    async connect() {
      status = {
        ...status,
        connected: true
      };
      return this.getStatus();
    },

    async disconnect() {
      status = {
        ...status,
        connected: false
      };
      return this.getStatus();
    },

    async sync() {
      status = {
        ...status,
        lastSyncAt: new Date().toLocaleString()
      };
      return this.getStatus();
    },

    async fetchThreads() {
      return [];
    },

    async createDraft(thread) {
      return {
        ok: true,
        mode: "mock",
        system: "outlook",
        threadId: thread?.id || null,
        message: "Draft creation simulated in mock mode."
      };
    },

    async updateDraft(thread, draft) {
      return {
        ok: true,
        mode: "mock",
        system: "outlook",
        threadId: thread?.id || null,
        draft: draft || null,
        message: "Draft update simulated in mock mode."
      };
    },

    async openMessage(thread) {
      return {
        ok: false,
        mode: "mock",
        system: "outlook",
        threadId: thread?.id || null,
        message: "Deep linking is unavailable in mock mode."
      };
    }
  };
}