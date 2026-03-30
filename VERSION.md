# VERSION

## Current Version
v13.2

## Status
Active development

## Last Confirmed Baseline
v13.1 completed and project has moved beyond it.

## Current Source of Truth
The project archive/files currently stored in the repository root are the authoritative implementation.

## Current File Layout
Flat root-level structure beside `index.html`:

- `data.json`
- `drafts.js`
- `filters.js`
- `index.html`
- `intelligence.js`
- `normalize.js`
- `render.js`
- `scoring.js`
- `script.js`
- `state.js`
- `storage.js`
- `styles.css`
- `workflow.js`

## Architecture Snapshot
- Frontend-only application
- ES module based JavaScript
- Flat root-level module structure
- `data.json` used as mock/local thread data source
- `localStorage` used for persisted browser state
- No live backend integration yet
- No live Outlook, Calendar/Tasks, or CRM integration yet

## Product Direction
The app is evolving from an inbox triage prototype into a pilot-oriented workflow assistant focused on:

- relationship intelligence
- meeting/task coordination
- Outlook-first workflow support
- future CRM integration readiness

## Versioning Rule
Roadmap discussion is not implementation truth.
Only the code currently present in the project files defines the actual implemented version.