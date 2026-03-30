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

    async createTask(taskInput = {}) {
      return {
        ok: true,
        mode: "mock",
        system: "calendar-task",
        task: {
          title: taskInput.title || "Untitled task",
          dueDate: taskInput.dueDate || null,
          notes: taskInput.notes || ""
        },
        message: "Task creation simulated in mock mode."
      };
    },

    async createReminder(reminderInput = {}) {
      return {
        ok: true,
        mode: "mock",
        system: "calendar-task",
        reminder: {
          title: reminderInput.title || "Untitled reminder",
          when: reminderInput.when || null,
          notes: reminderInput.notes || ""
        },
        message: "Reminder creation simulated in mock mode."
      };
    },

    async scheduleMeeting(meetingInput = {}) {
      return {
        ok: true,
        mode: "mock",
        system: "calendar-task",
        meeting: {
          title: meetingInput.title || "Untitled meeting",
          start: meetingInput.start || null,
          attendees: Array.isArray(meetingInput.attendees) ? meetingInput.attendees : [],
          notes: meetingInput.notes || ""
        },
        message: "Meeting scheduling simulated in mock mode."
      };
    }
  };
}