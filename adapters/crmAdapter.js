function createBaseStatus() {
  return {
    system: "crm",
    label: "CRM",
    connected: false,
    available: true,
    mode: "mock",
    lastSyncAt: null,
    capabilities: {
      readAccounts: false,
      readContacts: false,
      createActivity: false,
      updateOpportunity: false
    }
  };
}

export function createCrmAdapter() {
  let status = createBaseStatus();

  return {
    id: "crm",
    label: "CRM",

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

    async fetchAccount(thread = {}) {
      const accountName =
        thread.accountName ||
        thread.company ||
        thread.organization ||
        "Unknown Account";

      return {
        ok: true,
        mode: "mock",
        system: "crm",
        account: {
          id: `acct_${String(accountName).toLowerCase().replace(/\s+/g, "_")}`,
          name: accountName,
          tier: "Standard",
          health: thread.risk || "Unknown"
        }
      };
    },

    async fetchContacts(thread = {}) {
      const contacts = Array.isArray(thread.contacts)
        ? thread.contacts
        : thread.contact
          ? [thread.contact]
          : [];

      return {
        ok: true,
        mode: "mock",
        system: "crm",
        contacts
      };
    },

    async createActivity(activityInput = {}) {
      return {
        ok: true,
        mode: "mock",
        system: "crm",
        activity: {
          type: activityInput.type || "note",
          subject: activityInput.subject || "Untitled activity",
          detail: activityInput.detail || "",
          accountId: activityInput.accountId || null
        },
        message: "CRM activity creation simulated in mock mode."
      };
    },

    async updateOpportunity(opportunityInput = {}) {
      return {
        ok: true,
        mode: "mock",
        system: "crm",
        opportunity: {
          id: opportunityInput.id || null,
          stage: opportunityInput.stage || "Unchanged",
          amount: opportunityInput.amount || null,
          closeDate: opportunityInput.closeDate || null
        },
        message: "Opportunity update simulated in mock mode."
      };
    }
  };
}