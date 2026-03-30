# ARCHITECTURE NOTES

This document describes the current architectural understanding of the project, the responsibilities of major modules, the expected data flow, and the intended future direction.

This file is meant to reduce ambiguity during future changes and help reconcile roadmap plans with actual implementation.

---

## 1. Project Purpose

The application began as an inbox/conversation triage prototype and is evolving toward a pilot-oriented workflow assistant focused on:

- relationship intelligence
- follow-up drafting
- thread prioritization
- meeting/task coordination
- reduced context switching
- future Outlook-first workflow support
- future Calendar/Tasks and CRM integration readiness

Primary user personas include:

- Customer Success
- Support / Service
- operational analysts / internal workflow users

---

## 2. Current Architectural Style

### Current baseline
The project is currently understood as:

- a frontend-only web application
- using ES module JavaScript
- using a flat root-level file structure
- using `data.json` as the local/mock data source
- using browser `localStorage` for persistence
- having no confirmed live backend
- having no confirmed live Outlook / Calendar / CRM integration

### Architectural maturity level
The application is beyond a single-file prototype but is still pre-backend and pre-integration.

A reasonable characterization is:

- **modular frontend prototype**
- moving toward **pilot-grade frontend architecture**

---

## 3. File / Module Responsibilities

This section captures the intended role of the major files based on current project structure.

### `index.html`
Primary application shell.

Expected responsibilities:
- define core layout regions
- provide DOM containers for inbox list, detail panel, drafts, recommendations, notes, and workflow sections
- expose stable element IDs/classes required by JavaScript modules

### `styles.css`
Presentation layer.

Expected responsibilities:
- layout
- typography
- visual hierarchy
- selected-state styling
- card/panel styling
- responsive behavior if present

### `script.js`
Application entry point and orchestration layer.

Expected responsibilities:
- initialize the app
- load data from `data.json`
- restore saved state where applicable
- connect event listeners
- trigger render cycles
- coordinate interactions between state, storage, render, and workflow/draft logic

### `state.js`
In-memory application state.

Expected responsibilities:
- hold the current threads dataset
- track selected thread
- track per-thread draft state
- track per-thread notes/workflow/UI state
- expose helpers for reading/updating state consistently

### `storage.js`
Persistence abstraction over browser storage.

Expected responsibilities:
- save/load notes
- save/load drafts
- save/load workflow state
- save/load UI state
- isolate `localStorage` access from broader app logic

### `render.js`
UI rendering layer.

Expected responsibilities:
- render thread list
- render selected thread details
- render recommendation areas
- render notes/drafts/workflow sections
- update DOM from current state

### `drafts.js`
Draft generation and draft-state handling.

Expected responsibilities:
- generate follow-up draft variations
- track tone or variation selections
- preserve original generated drafts
- preserve edited variations
- reset a variation to generated original
- support overwrite safeguards where needed

### `workflow.js`
Workflow and coordination logic.

Expected responsibilities:
- generate or derive next-step guidance
- expose coordination recommendations
- support workflow-oriented UI blocks
- prepare future task/meeting suggestion logic

### `filters.js`
List refinement and recommendation selection logic.

Expected responsibilities:
- filter threads
- sort threads
- select recommended/high-priority thread
- keep recommendation logic aligned with visible list state

### `scoring.js`
Prioritization and explainability logic.

Expected responsibilities:
- compute smart score
- apply weighted factors such as priority, risk, urgency, sentiment
- support score transparency/breakdown UI
- help rank or recommend threads

### `intelligence.js`
Scenario and insight logic.

Expected responsibilities:
- classify scenario types
- derive summary insights
- extract concerns or follow-up cues
- support relationship/workflow intelligence presentation

### `normalize.js`
Normalization and schema-shaping helpers.

Expected responsibilities:
- standardize raw thread data
- normalize arrays/fields/participants/tasks/attachments
- protect the rest of the app from inconsistent mock data structure

### `data.json`
Mock/local data source.

Expected responsibilities:
- contain thread records used by the UI
- act as the current local simulation dataset
- support triage, drafting, scoring, and workflow demonstrations

---

## 4. Current High-Level Layering

A useful mental model for the current architecture is:

### Layer 1 — Data source
- `data.json`

### Layer 2 — Data shaping and intelligence
- `normalize.js`
- `intelligence.js`
- `scoring.js`
- `workflow.js`

### Layer 3 — State and persistence
- `state.js`
- `storage.js`

### Layer 4 — Interaction logic / orchestration
- `script.js`
- `drafts.js`
- `filters.js`

### Layer 5 — UI
- `render.js`
- `index.html`
- `styles.css`

This is not a strict enforced architecture unless confirmed in code, but it is a useful working model.

---

## 5. Expected Runtime Flow

### App startup
Typical expected startup flow:

1. load `index.html`
2. load root-level JS modules
3. fetch/load `data.json`
4. normalize input data if needed
5. initialize in-memory state
6. restore persisted browser state from `localStorage`
7. compute initial recommendation/scoring/workflow values
8. render initial UI
9. attach interaction handlers

### Thread selection flow
Typical expected thread selection flow:

1. user selects a thread in the inbox list
2. selected thread ID updates in state
3. render layer refreshes selected-thread panels
4. drafts/notes/workflow context for that thread are displayed
5. recommendation/highlight state updates if needed

### Draft generation flow
Typical expected draft flow:

1. user requests draft generation
2. current selected thread context is read
3. draft variations are generated
4. draft state is stored in memory
5. draft state is optionally persisted
6. render layer updates composer/draft views

### Draft editing flow
Typical expected edit flow:

1. user edits a variation
2. edited text updates per-thread draft state
3. original generated text is preserved separately if reset is supported
4. updated draft state persists if persistence is enabled
5. render refresh keeps user edits visible

### Recommendation flow
Typical expected recommendation flow:

1. thread scores are computed or refreshed
2. visible thread list is filtered/sorted
3. best candidate recommendation is selected
4. banner or recommendation area shows the candidate
5. user can act on the recommendation by selecting the thread

---

## 6. State Model

A likely working state model includes:

- all loaded threads
- selected thread ID
- per-thread notes
- per-thread draft states
- per-thread workflow states
- UI state such as active variation, tone, or filters
- recommendation-related derived state

### Important principle
Derived values such as:
- score
- recommendation
- coordination suggestion

should ideally be recomputed from source state rather than manually duplicated in multiple places.

---

## 7. Persistence Model

### Current persistence mechanism
Persistence is currently assumed to be browser-local via `localStorage`.

### Good uses of current persistence
Reasonable persisted items include:
- notes
- draft variations
- edited draft text
- active tone
- selected variation
- workflow/UI state per thread

### Current limitations
Because persistence is browser-local:

- no cross-device sync exists
- no multi-user consistency exists
- clearing browser data removes persisted state
- data durability is limited

This is acceptable for current prototype/pilot stages but not for a full production workflow system.

---

## 8. Rendering Model

The rendering approach is likely DOM-based, driven by current application state.

### Expected rendering characteristics
- list view driven by filtered/sorted thread array
- detail view driven by selected thread
- draft pane driven by per-thread draft state
- workflow pane driven by per-thread or derived recommendation logic
- banner/recommendation view driven by scoring + list context

### Rendering risks
Potential fragility points:
- missing DOM IDs/classes
- rendering from partially normalized data
- duplicated DOM update logic across modules
- stale state references after refactors

---

## 9. Design Principles for Future Changes

To keep the architecture healthy, future edits should follow these principles.

### 1. Preserve clear separation of concerns
Prefer:
- state logic in `state.js`
- persistence logic in `storage.js`
- rendering logic in `render.js`
- scoring logic in `scoring.js`
- workflow logic in `workflow.js`

Avoid placing all logic inside `script.js`.

### 2. Keep the source of truth explicit
Use:
- current project files as implementation truth
- roadmap files as planning truth

Do not confuse planned features with implemented features.

### 3. Prefer derived values over duplicated values
If a score or recommendation can be recomputed from state, avoid storing many redundant copies.

### 4. Minimize hidden cross-module coupling
If one module depends on DOM IDs, state shape, or normalization behavior from another, document it clearly.

### 5. Make persistence replaceable
Even if `localStorage` remains current behavior, broader code should treat persistence as a replaceable storage boundary.

---

## 10. Known Architectural Risks

### Flat structure scaling risk
As the number of modules grows, a flat root structure may become less maintainable.

### Incomplete service boundaries
If direct storage access or direct JSON assumptions are spread across modules, future backend migration becomes harder.

### UI/state coupling
If rendering logic and state mutation are mixed heavily, regression risk rises.

### Data shape dependency
If modules assume exact field shapes from `data.json`, schema changes may cause breakage.

### Documentation drift
Architecture notes are only valuable if kept aligned with the actual codebase.

---

## 11. Future Architecture Direction

The likely future direction should move toward a clearer frontend architecture with service boundaries.

### Near-term direction
- strengthen module boundaries
- keep persistence centralized
- improve explainability and workflow reasoning
- reduce accidental duplication across modules

### Mid-term direction
Introduce service-style abstractions, such as:
- thread service
- draft service
- note service
- recommendation service
- coordination service

These can still be local/mock implementations at first.

### Longer-term direction
Prepare adapter boundaries for:
- Outlook email
- Calendar / Tasks
- CRM

This allows the UI and workflow logic to depend on stable contracts instead of raw external systems.

---

## 12. Suggested Future Folder Evolution

If the project grows further, a future structure could evolve toward something like:

```text
index.html
styles/
  styles.css
data/
  data.json
app/
  script.js
  state.js
  render.js
services/
  storage.js
  threadService.js
  draftService.js
  workflowService.js
logic/
  scoring.js
  intelligence.js
  normalize.js
  filters.js
docs/
  VERSION.md
  CHANGELOG.md
  ROADMAP_STATUS.md
  PROJECT_MANIFEST.json
  README.md
  KNOWN_ISSUES.md
  TEST_CHECKLIST.md
  ARCHITECTURE_NOTES.md