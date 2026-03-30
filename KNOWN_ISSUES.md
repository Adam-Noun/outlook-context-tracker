# KNOWN ISSUES

This file tracks known problems, risks, limitations, and technical debt in the current project.

## Purpose
Use this document to record:

- confirmed bugs
- known UX problems
- technical debt
- incomplete roadmap items
- architecture risks
- assumptions requiring validation

This file should be updated whenever a new issue is discovered or a known issue is resolved.

---

## Current Baseline

Project status is currently based on a frontend-only application with:

- root-level ES modules
- `data.json` as the mock/local dataset
- browser `localStorage` persistence
- no confirmed live backend integration
- no confirmed live Outlook / Calendar / CRM integration

---

## Known Risks and Issues

### 1. Roadmap drift risk
**Status:** Open  
**Severity:** High

**Description**  
Roadmap discussion and actual implementation may diverge over time.  
A planned milestone must not be assumed implemented unless confirmed in code.

**Impact**  
Can lead to:
- incorrect implementation assumptions
- edits made against stale architecture expectations
- missing or duplicated work

**Mitigation**
- audit files before edits
- compare roadmap files against current code
- treat archive/repository contents as source of truth

---

### 2. Flat root-level structure may become harder to maintain
**Status:** Open  
**Severity:** Medium

**Description**  
The current project uses a flat root-level layout for all major files.

**Impact**  
As the project grows, this may:
- reduce discoverability
- increase import confusion
- make scaling harder
- raise the chance of accidental file omission

**Mitigation**
- maintain `PROJECT_MANIFEST.json`
- consider future folder grouping when appropriate
- keep imports and file responsibilities clearly documented

---

### 3. Implementation status may be unclear without audit
**Status:** Open  
**Severity:** High

**Description**  
Not all roadmap items are guaranteed to be reflected in code, and some code may exist without being clearly documented.

**Impact**
- features may be assumed present when they are not
- duplicate work may be introduced
- regressions may occur during edits

**Mitigation**
- require file inventory before code changes
- map imports/exports before refactors
- reconcile roadmap and implementation before new feature work

---

### 4. No confirmed automated test coverage
**Status:** Open  
**Severity:** Medium

**Description**  
There is currently no confirmed automated test suite.

**Impact**
- regressions may be harder to detect
- feature changes require manual verification
- refactors are higher risk

**Mitigation**
- maintain a manual `TEST_CHECKLIST.md`
- introduce automated tests later if the app continues to mature

---

### 5. Browser storage limitations
**Status:** Open  
**Severity:** Medium

**Description**  
State persistence currently relies on browser `localStorage`.

**Impact**
- data is browser-local only
- storage can be cleared by the user
- persistence is not shared across devices
- cannot support multi-user scenarios

**Mitigation**
- acceptable for prototype/pilot stage
- replace or abstract later with a service/backend layer

---

### 6. No confirmed live integration adapters
**Status:** Open  
**Severity:** High

**Description**  
Outlook, Calendar/Tasks, and CRM integrations are part of product direction, but no live adapter integration is confirmed by default.

**Impact**
- current workflow remains mock-data driven
- pilot realism is limited
- integration assumptions may be premature

**Mitigation**
- keep integration status explicit in manifest/version docs
- treat adapter development as separate tracked milestones

---

### 7. Potential orphaned or lightly used modules
**Status:** Open  
**Severity:** Medium

**Description**  
Some files, such as normalization or utility modules, may become underused or disconnected unless periodically audited.

**Impact**
- dead code may accumulate
- maintenance burden increases
- developers may misunderstand current dependencies

**Mitigation**
- periodically audit import graph
- identify files with no active usage
- remove or reintegrate intentionally

---

### 8. UI-to-DOM dependency fragility
**Status:** Open  
**Severity:** Medium

**Description**  
Frontend rendering logic may depend on exact DOM IDs/classes in `index.html`.

**Impact**
- UI changes can silently break JavaScript behavior
- refactors may fail unless DOM references are validated

**Mitigation**
- audit DOM IDs referenced by JavaScript
- document critical IDs if needed
- validate HTML/JS consistency after edits

---

### 9. Mock data schema assumptions
**Status:** Open  
**Severity:** Medium

**Description**  
Rendering, scoring, workflow, and intelligence logic may rely on expected thread/data shapes in `data.json`.

**Impact**
- missing fields may cause runtime errors
- expanding schema could break existing logic
- normalization may be incomplete

**Mitigation**
- validate thread schema during audits
- use normalization helpers consistently
- document expected data shape

---

### 10. Limited traceability without disciplined updates
**Status:** Open  
**Severity:** Medium

**Description**  
Even with manifest/version files added, traceability still depends on keeping them updated.

**Impact**
- documents may become stale
- backup metadata may stop matching code reality

**Mitigation**
- update docs whenever version or architecture changes
- align `README.md`, `VERSION.md`, and `CHANGELOG.md` after significant edits

---

## Resolved Issues

Use this section to move issues out of the active list once addressed.

### Example format
- **[Resolved] Issue name** — fixed in `vX.Y`

---

## Issue Update Rule

Whenever code changes significantly, review this file and update:

- issue status
- severity
- mitigation
- resolved items