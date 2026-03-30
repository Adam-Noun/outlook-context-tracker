# Outlook Conversation Triage Demo

A frontend workflow assistant prototype/pilot focused on:

- conversation triage
- relationship intelligence
- follow-up drafting
- coordination guidance

This project is evolving toward a pilot-oriented workflow tool for teams such as:

- Customer Success
- Support / Service
- operational analysts and internal workflow users

---

## Current Status

**Current version:** `v13.2`  
**Development status:** Active development

This repository currently represents a frontend-only application with:

- root-level ES modules
- `data.json` as the mock/local data source
- browser `localStorage` persistence
- no confirmed live backend integration
- no confirmed live Outlook, Calendar/Tasks, or CRM integration

For formal version and roadmap context, see:

- `VERSION.md`
- `CHANGELOG.md`
- `ROADMAP_STATUS.md`
- `PROJECT_MANIFEST.json`

---

## Project Structure

```text
data.json
drafts.js
filters.js
index.html
intelligence.js
normalize.js
render.js
scoring.js
script.js
state.js
storage.js
styles.css
workflow.js
VERSION.md
CHANGELOG.md
ROADMAP_STATUS.md
PROJECT_MANIFEST.json
README.md