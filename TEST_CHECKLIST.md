# TEST CHECKLIST

This file provides a manual verification checklist for the current project.

## Purpose
Use this checklist after meaningful UI, state, workflow, or persistence changes to reduce regression risk.

---

## Test Scope

Current project assumptions:

- frontend-only app
- ES modules
- `data.json` as mock/local data source
- `localStorage` persistence
- no confirmed automated tests
- no confirmed live external integrations

---

## Pre-Test Setup

Before testing:

1. serve the app through a local HTTP server
2. open the browser dev tools console
3. confirm there are no immediate module load errors
4. confirm `data.json` loads successfully
5. if necessary, clear `localStorage` for a clean baseline
6. test again with existing `localStorage` populated

---

## A. App Load and Initialization

### A1. Basic load
- [ ] App loads without a blank screen
- [ ] No critical errors appear in console
- [ ] `index.html` loads expected layout
- [ ] styles are applied
- [ ] JavaScript modules load correctly

### A2. Data loading
- [ ] `data.json` is fetched successfully
- [ ] thread list renders
- [ ] first/default selected thread appears correctly
- [ ] no visible rendering corruption on initial load

---

## B. Thread List and Selection

### B1. Thread rendering
- [ ] thread list items display correctly
- [ ] visible fields render as expected
- [ ] no broken placeholders or undefined values appear

### B2. Thread selection
- [ ] clicking a thread selects it
- [ ] selected thread detail view updates
- [ ] selection highlight updates correctly
- [ ] switching threads repeatedly does not break UI

---

## C. Filtering / Sorting / Recommendation Behavior

### C1. Filters
- [ ] filters apply correctly
- [ ] filtered thread list updates as expected
- [ ] clearing filters restores expected results

### C2. Sorting
- [ ] sorting changes list order correctly
- [ ] no missing threads after sort changes
- [ ] selected thread behavior remains stable after sorting

### C3. Recommendation behavior
- [ ] top recommendation appears when expected
- [ ] recommendation matches visible list logic
- [ ] clicking recommendation selects the intended thread
- [ ] recommendation remains consistent after filter/sort changes

---

## D. Thread Detail / Context / Signals

### D1. Detail panel
- [ ] selected thread summary renders correctly
- [ ] related metadata appears correctly
- [ ] no malformed sections or missing labels

### D2. Priority / scoring signals
- [ ] smart score displays correctly
- [ ] score breakdown, if present, matches displayed total
- [ ] risk/priority/urgency/sentiment values appear consistent

### D3. Coordination / workflow section
- [ ] coordination block renders correctly if implemented
- [ ] changing selected thread updates workflow recommendation
- [ ] displayed owner/timing/type/reason are coherent

---

## E. Draft Generation and Editing

### E1. Draft generation
- [ ] generate drafts action works
- [ ] expected draft variations appear
- [ ] tone selection affects draft output if supported

### E2. Draft editing
- [ ] user can edit a generated draft
- [ ] edits remain visible while staying on the thread
- [ ] switching between variations works correctly

### E3. Reset behavior
- [ ] reset current variation restores generated original
- [ ] only the active variation resets
- [ ] other draft variations remain unchanged

### E4. Regenerate safeguard
- [ ] edited drafts trigger confirmation before overwrite
- [ ] cancelling regeneration preserves edits
- [ ] confirming regeneration replaces drafts as expected

---

## F. Notes / Persistence / State Recovery

### F1. Notes persistence
- [ ] notes can be edited
- [ ] notes persist after thread switching
- [ ] notes persist after page refresh if expected

### F2. Draft persistence
- [ ] generated drafts persist after thread switching
- [ ] edited drafts persist after refresh if expected
- [ ] tone/variation state restores correctly if expected

### F3. General state persistence
- [ ] per-thread state restores correctly
- [ ] no obvious cross-thread contamination occurs
- [ ] restoring saved state does not corrupt rendering

---

## G. Workflow Stability

### G1. Repeated interaction stability
- [ ] repeatedly switching threads does not break state
- [ ] repeatedly generating drafts does not crash UI
- [ ] repeated filter/sort changes remain stable

### G2. Refresh and reload behavior
- [ ] refresh does not break persisted state handling
- [ ] app reloads cleanly after edits
- [ ] no duplicate rendering appears after reload

---

## H. Error / Edge Case Checks

### H1. Missing or unusual data
- [ ] UI handles missing optional fields gracefully
- [ ] no `undefined`/`null` text appears in obvious places
- [ ] no crashes when selecting threads with sparse data

### H2. Empty-state behavior
- [ ] filtered empty state is handled cleanly
- [ ] no broken layout when no threads match filters

### H3. Console health
- [ ] no repeated runtime errors during normal use
- [ ] no obvious import/export errors
- [ ] no fetch/path errors

---

## I. Documentation / Versioning Consistency

After major changes, confirm documentation is still accurate.

- [ ] `README.md` matches current run instructions
- [ ] `VERSION.md` reflects current version
- [ ] `CHANGELOG.md` includes recent changes
- [ ] `ROADMAP_STATUS.md` still reflects roadmap intent accurately
- [ ] `PROJECT_MANIFEST.json` still matches actual file set
- [ ] `KNOWN_ISSUES.md` was reviewed and updated

---

## J. Release Readiness Check

Before calling a version complete:

- [ ] no critical console errors
- [ ] key user workflows complete successfully
- [ ] persistence works as expected
- [ ] recommendation behavior works
- [ ] draft workflow works
- [ ] documentation files updated
- [ ] file inventory still matches project root

---

## Suggested Test Cycle

Use this order after meaningful changes:

1. app load
2. thread selection
3. filter/sort/recommendation
4. detail rendering
5. draft generation/editing
6. persistence and refresh
7. edge cases
8. documentation consistency

---

## Recommended Future Improvement

When the project matures further, consider adding:

- automated UI tests
- schema validation tests for `data.json`
- import/export consistency checks
- smoke tests for render/state initialization