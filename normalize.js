const INTERNAL_EMAIL_DOMAINS = ["company.com", "internal.company.com"];

function safeArray(value) {
  return Array.isArray(value) ? value : [];
}

function safeString(value, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function safeNumber(value, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function normalizeEmail(email = "") {
  return String(email).trim().toLowerCase();
}

function isInternalEmail(email = "") {
  const normalized = normalizeEmail(email);
  if (!normalized || !normalized.includes("@")) return false;
  return INTERNAL_EMAIL_DOMAINS.some((domain) => normalized.endsWith(`@${domain}`));
}

function inferParticipantType(email = "", explicitType = "") {
  if (explicitType) return explicitType;
  if (!email) return "unknown";
  return isInternalEmail(email) ? "internal" : "external";
}

function normalizeParticipant(participant = {}) {
  if (typeof participant === "string") {
    return {
      name: participant,
      email: "",
      company: "",
      role: "",
      type: "unknown"
    };
  }

  const email = safeString(participant.email);

  return {
    name: safeString(participant.name),
    email,
    company: safeString(participant.company),
    role: safeString(participant.role),
    type: inferParticipantType(email, safeString(participant.type))
  };
}

function inferAttachmentCategory(fileName = "", mimeType = "") {
  const name = String(fileName).toLowerCase();
  const type = String(mimeType).toLowerCase();

  if (type.includes("presentation") || name.endsWith(".ppt") || name.endsWith(".pptx")) return "presentation";
  if (type.includes("spreadsheet") || name.endsWith(".xls") || name.endsWith(".xlsx") || name.endsWith(".csv")) return "spreadsheet";
  if (type.includes("image") || name.endsWith(".png") || name.endsWith(".jpg") || name.endsWith(".jpeg") || name.endsWith(".gif") || name.endsWith(".webp")) return "image";
  if (type.includes("pdf") || type.includes("document") || name.endsWith(".pdf") || name.endsWith(".doc") || name.endsWith(".docx")) return "document";
  if (type.includes("zip") || type.includes("archive") || name.endsWith(".zip") || name.endsWith(".rar")) return "archive";

  return "other";
}

function normalizeAttachment(attachment = {}, index = 0) {
  const fileName =
    safeString(attachment.fileName) ||
    safeString(attachment.name) ||
    `attachment_${index + 1}`;

  const mimeType = safeString(attachment.mimeType || attachment.type);

  return {
    id: safeString(attachment.id, `att_${index + 1}`),
    fileName,
    mimeType,
    sizeBytes: safeNumber(attachment.sizeBytes ?? attachment.size, 0),
    category: safeString(attachment.category) || inferAttachmentCategory(fileName, mimeType)
  };
}

function normalizeTask(task = {}, index = 0, threadId = "") {
  if (typeof task === "string") {
    return {
      id: `task_${threadId || "thread"}_${index + 1}`,
      title: task,
      description: "",
      ownerName: "",
      ownerEmail: "",
      ownerType: "unknown",
      status: "open",
      priority: "medium",
      dueAt: null,
      source: "manual",
      sourceMessageId: null,
      relatedEntityType: "thread",
      relatedEntityId: threadId || "",
      createdAt: null,
      updatedAt: null
    };
  }

  const ownerEmail = safeString(task.ownerEmail);

  return {
    id: safeString(task.id, `task_${threadId || "thread"}_${index + 1}`),
    title: safeString(task.title || task.name, `Task ${index + 1}`),
    description: safeString(task.description),
    ownerName: safeString(task.ownerName || task.owner),
    ownerEmail,
    ownerType: inferParticipantType(ownerEmail, safeString(task.ownerType)),
    status: safeString(task.status, "open"),
    priority: safeString(task.priority, "medium"),
    dueAt: task.dueAt || null,
    source: safeString(task.source, "manual"),
    sourceMessageId: task.sourceMessageId || null,
    relatedEntityType: safeString(task.relatedEntityType, "thread"),
    relatedEntityId: safeString(task.relatedEntityId, threadId || ""),
    createdAt: task.createdAt || null,
    updatedAt: task.updatedAt || null
  };
}

function normalizeMeeting(meeting = {}, index = 0) {
  return {
    id: safeString(meeting.id, `meeting_${index + 1}`),
    title: safeString(meeting.title, `Meeting ${index + 1}`),
    type: safeString(meeting.type, "other"),
    status: safeString(meeting.status, "scheduled"),
    scheduledAt: meeting.scheduledAt || null,
    durationMinutes: safeNumber(meeting.durationMinutes, 0),
    attendees: safeArray(meeting.attendees).map(normalizeParticipant),
    agenda: safeArray(meeting.agenda).map((item) => safeString(item)).filter(Boolean),
    notes: safeString(meeting.notes),
    notesStatus: safeString(meeting.notesStatus, "pending"),
    followUpRequired: Boolean(meeting.followUpRequired),
    relatedMessageIds: safeArray(meeting.relatedMessageIds)
  };
}

function normalizeFromField(from) {
  if (typeof from === "string") {
    return {
      name: from,
      email: "",
      company: "",
      role: "",
      type: "unknown"
    };
  }

  return normalizeParticipant(from || {});
}

function normalizeRecipients(recipients) {
  return safeArray(recipients).map(normalizeParticipant);
}

function inferDirection(message = {}) {
  const explicit = safeString(message.direction);
  if (explicit) return explicit;

  const fromEmail =
    typeof message.from === "object" && message.from
      ? safeString(message.from.email)
      : "";

  if (fromEmail && isInternalEmail(fromEmail)) return "outbound";
  return "inbound";
}

function normalizeMessage(message = {}, index = 0, thread = {}) {
  const from = normalizeFromField(message.from);
  const to = normalizeRecipients(message.to);
  const cc = normalizeRecipients(message.cc);
  const direction = inferDirection(message);
  const sentAt = message.sentAt || message.date || null;
  const receivedAt = message.receivedAt || sentAt || null;

  const internal =
    typeof message.internal === "boolean"
      ? message.internal
      : direction === "internal" || isInternalEmail(from.email);

  const external =
    typeof message.external === "boolean"
      ? message.external
      : !internal;

  return {
    id: safeString(message.id, `msg_${thread.id || "thread"}_${index + 1}`),
    subject: safeString(message.subject, thread.subject || ""),
    direction,
    from,
    to,
    cc,
    sentAt,
    receivedAt,
    internal,
    external,
    attachments: safeArray(message.attachments).map((attachment, attachmentIndex) =>
      normalizeAttachment(attachment, attachmentIndex)
    ),
    body: safeString(message.body),
    summary: safeString(message.summary),
    tags: safeArray(message.tags).map((tag) => safeString(tag)).filter(Boolean)
  };
}

function inferThreadType(thread = {}) {
  if (thread.threadType) return thread.threadType;

  const combined = `${safeString(thread.subject)} ${safeString(thread.preview)}`.toLowerCase();

  if (combined.includes("renewal")) return "renewal";
  if (combined.includes("incident")) return "incident";
  if (combined.includes("onboarding")) return "onboarding";
  if (combined.includes("qbr")) return "exec-review";
  if (combined.includes("follow-up")) return "meeting-follow-up";
  if (combined.includes("adoption")) return "adoption";

  return "general";
}

function buildParticipants(thread = {}, normalizedMessages = []) {
  const explicitParticipants = thread.participants || {};
  const internal = safeArray(explicitParticipants.internal).map(normalizeParticipant);
  const external = safeArray(explicitParticipants.external).map(normalizeParticipant);

  if (internal.length || external.length) {
    return { internal, external };
  }

  const people = [];

  if (thread.contact) {
    people.push(normalizeParticipant(thread.contact));
  }

  normalizedMessages.forEach((message) => {
    people.push(message.from);
    people.push(...message.to);
    people.push(...message.cc);
  });

  const map = new Map();

  people.forEach((person) => {
    const normalized = normalizeParticipant(person);
    const key = normalized.email || normalized.name;
    if (!key) return;
    if (!map.has(key)) {
      map.set(key, normalized);
    }
  });

  const all = [...map.values()];

  return {
    internal: all.filter((person) => person.type === "internal"),
    external: all.filter((person) => person.type === "external")
  };
}

export function normalizeThread(thread = {}) {
  const messages = safeArray(thread.messages).map((message, index) =>
    normalizeMessage(message, index, thread)
  );

  const tasks = safeArray(thread.tasks).length
    ? safeArray(thread.tasks).map((task, index) => normalizeTask(task, index, thread.id))
    : safeArray(thread.actionItems).map((task, index) => normalizeTask(task, index, thread.id));

  return {
    id: safeString(thread.id),
    subject: safeString(thread.subject, "Untitled thread"),
    preview: safeString(thread.preview),
    status: safeString(thread.status, "Open"),
    priority: safeString(thread.priority, "Medium"),
    risk: safeString(thread.risk, "Low"),
    urgency: safeString(thread.urgency, "Low"),
    sentiment: safeString(thread.sentiment, "Neutral"),
    smartScore: safeNumber(thread.smartScore, 0),

    threadType: inferThreadType(thread),
    scenarioType: safeString(thread.scenarioType, "general"),
    customerFacing:
      typeof thread.customerFacing === "boolean"
        ? thread.customerFacing
        : true,
    channel: safeString(thread.channel, "email"),

    contact: {
      name: safeString(thread.contact?.name),
      role: safeString(thread.contact?.role),
      company: safeString(thread.contact?.company),
      email: safeString(thread.contact?.email)
    },

    participants: buildParticipants(thread, messages),
    relationshipContext: safeString(thread.relationshipContext),
    followUp: safeString(thread.followUp),

    actionItems: safeArray(thread.actionItems).map((item) => safeString(item)).filter(Boolean),
    tasks,
    meetings: safeArray(thread.meetings).map((meeting, index) => normalizeMeeting(meeting, index)),
    messages,
    timeline: safeArray(thread.timeline)
  };
}

export function normalizeThreads(threads = []) {
  return safeArray(threads).map(normalizeThread);
}