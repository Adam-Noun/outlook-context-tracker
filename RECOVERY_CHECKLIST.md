# RECOVERY CHECKLIST

This document describes what to do if the project is partially lost, renamed incorrectly, recovered from a zip, or resumed after a long gap.

Its purpose is to restore confidence in the codebase before making changes.

---

## 1. Recovery Goals

When recovering the project, the goals are:

- confirm the file set
- confirm the current version baseline
- confirm which files are authoritative
- detect missing or renamed files
- confirm how to run the app
- confirm whether the roadmap and the code still match
- avoid making edits on top of a broken baseline

---

## 2. First Rule

Do **not** start coding immediately after recovery.

First:
1. inventory files
2. verify core app structure
3. verify documentation files
4. compare implementation against roadmap notes
5. run the app
6. only then make changes

---

## 3. Expected Core File Set

At the current documented baseline, the project is expected to include:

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
KNOWN_ISSUES.md
TEST_CHECKLIST.md
ARCHITECTURE_NOTES.md
RECOVERY_CHECKLIST.md
AI_HANDOFF_PROMPT.md
DOM_ID_MAP.md