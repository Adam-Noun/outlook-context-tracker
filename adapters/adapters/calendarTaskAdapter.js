function createBaseStatus() {
  return {
    system: "calendar-task",
    label: "Calendar & Tasks",
    connected: false,
    available: true,
    mode: "mock",
    lastSyncAt: null,
    capabilities: {
      createTask: false,
      createReminder: false,
      scheduleMeeting: false
    }
  };
}

export function createCalendarTaskAdapter() {
  let status = createBaseStatus();

  return {
    id: "calendar-task",
    label: "Calendar & Tasks",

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

    async createTask() {
      return { ok: true, mode: "mock" };
    },

    async createReminder() {
      return { ok: true, mode: "mock" };
    },

    async scheduleMeeting() {
      return { ok: true, mode: "mock" };
    }
  };
}