function createBaseStatus() {
  return {
    system: "crm",
    label: "CRM",
    connected: false,
    available: true,
    mode: "placeholder",
    lastSyncAt: null,
    capabilities: {
      accountLookup: false,
      contactLookup: false,
      opportunityLookup: false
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

    async getAccountByCompany() {
      return null;
    },

    async getContactByEmail() {
      return null;
    },

    async getOpenOpportunities() {
      return [];
    }
  };
}
