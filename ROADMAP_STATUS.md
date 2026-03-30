# ROADMAP STATUS

## Product Direction
The application is intended to support:

- relationship intelligence
- meeting/task coordination
- Outlook-first workflows
- eventual CRM-connected workflow visibility

Primary user personas:
- Customer Success
- Support / Service
- Analyst / operational workflow users

---

## Roadmap Summary

### v10 — Persistence + Coordination Foundations
**Intent**
Stabilize workflow continuity and make the app safer for real usage.

**Target capabilities**
- persistent draft storage
- reset current variation
- regenerate safeguard
- recommendation banner click-to-select
- score breakdown UI
- next coordination step block

**Status**
Needs confirmation against codebase whenever auditing a new archive.

---

### v11 — Workflow Intelligence Polish
**Intent**
Improve tasking, meeting preparation, and follow-up actionability.

**Target capabilities**
- richer composer actions
- better recommendation explanation
- thread hints like:
  - needs meeting
  - needs task
  - waiting
  - escalate internally

**Status**
Needs confirmation against codebase whenever auditing a new archive.

---

### v12 — Frontend Refactor for Pilot Readiness
**Intent**
Move from prototype structure toward maintainable frontend architecture.

**Target capabilities**
- modularized code
- centralized state patterns
- separated render/scoring/persistence responsibilities

**Status**
Partially reflected by the current multi-file ES module structure, but should be validated in code.

---

### v13 — Service Layer / Mock Backend Contracts
**Intent**
Prepare for future integrations by reducing tight coupling to direct storage and JSON assumptions.

**Target capabilities**
- thread service
- draft service
- note service
- recommendation service
- coordination service

**Status**
Should not be assumed complete without explicit code validation.

---

### v14 — Pilot App Shell
**Intent**
Prepare the app for integration-oriented pilot use.

**Target capabilities**
- user profile / preferences
- app initialization layer
- Outlook adapter contract
- Calendar/task adapter contract
- CRM adapter placeholder
- connected systems UI shell

**Status**
Future target unless explicitly confirmed in code.

---

## Current Reality Rule
This document records roadmap intent.
It does **not** prove implementation.
Actual implementation status must always be reconciled against the current project files.

---

## Current Known Baseline
The currently known project is a flat root-level frontend app with:

- `index.html`
- `styles.css`
- root-level ES modules
- `data.json`
- browser `localStorage` persistence
- no confirmed live external integrations

---

## Required Audit Rule
Before any major change:
1. inventory all files
2. confirm import/export relationships
3. compare current code to roadmap intent
4. identify completed, partial, and missing features
5. only then implement changes