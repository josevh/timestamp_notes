# AGENTS.md

Guidance for AI coding agents working in this repository.

## Project Overview

**Timestamp Notes** is a browser-based, single-page note-taking app for technical interviewers. It captures structured interview feedback (pros, cons, assessments) with automatic timestamps and persists everything in LocalStorage — no backend, no build step.

Hosted on GitHub Pages via Jekyll: `https://josevh.github.io/timestamp_notes/`

---

## Repository Layout

```
timestamp_notes/
├── index.html          # Only HTML file — entry point and all UI markup
├── js/notes.js         # All application logic (constants, state, DOM manipulation)
├── css/notes.css       # Custom styles
├── fonts/              # Bootstrap 3 Glyphicon font files (do not modify)
└── _config.yml         # Jekyll config (single line: theme)
```

There are no subdirectories to create, no build artifacts, and no package manager files.

---

## Tech Stack

| Layer      | Technology                        |
|------------|-----------------------------------|
| HTML       | HTML5, Bootstrap 3.3.7 (via CDN)  |
| JavaScript | Vanilla JS + jQuery 3.1.1 + jQuery UI 1.12.1 (via CDN) |
| Storage    | Browser LocalStorage              |
| Hosting    | GitHub Pages + Jekyll             |

All external dependencies are loaded from CDNs in `index.html`. There is **no npm, no webpack, no transpilation**.

---

## How to Run

Open `index.html` in any modern browser. No server needed. No install step.

```bash
open index.html        # macOS
xdg-open index.html    # Linux
```

For GitHub Pages preview, push to `master` — Pages deploys automatically.

---

## How to Test

There are no automated tests. Manual verification is required:

1. Open `index.html` in a browser.
2. Type a note with a prefix (`+`, `++`, `-`, `--`, `~`, `=`) → confirm it routes to the correct field.
3. Type a note with no prefix → confirm a timestamp is prepended.
4. Reload the page → confirm notes persist (LocalStorage).
5. Click "New Interview" → confirm current notes are archived and the template loads.
6. Click "Clear Note" → confirm the confirmation dialog appears, then all fields empty.
7. Type in the note input and press Tab → confirm autocomplete from the 19 rubric dimensions.

---

## Core Logic in `js/notes.js`

### Key Constants

| Constant              | Purpose                                                      |
|-----------------------|--------------------------------------------------------------|
| `FIELDS`              | Array of 8 field names (`name`, `overview`, `pros`, etc.)   |
| `SPECIAL_CHARACTERS`  | Maps input prefixes to target field names                    |
| `PREFIXES`            | Maps input prefixes to display labels (e.g. `++` → `[++]`)  |
| `AVAILBLE_DIMENSIONS` | 19 rubric assessment dimensions (typo in name — do not rename without updating all references) |
| `QUESTIONS`           | Interview-type → field/question templates mapping            |
| `TEMPLATES_OPTION`    | Metadata for the interview-type selector UI                  |

### Key Functions

| Function                                        | What it does                                                  |
|-------------------------------------------------|---------------------------------------------------------------|
| `takeNote(text)`                                | Parses input prefix, routes to correct field                  |
| `record(field, text, prefix)`                   | Appends entry to field with optional prefix; saves to LocalStorage |
| `getTimeStamp()`                                | Returns locale time string                                    |
| `clearNotes()` / `clearFields()`                | Wipes session data (with confirmation dialog)                 |
| `newInterview(questionMap, fieldNames, type)`   | Archives current notes, prompts for candidate name, loads template |
| `populateFields(questionMap, interviewType)`    | Auto-fills form fields from interview template                |
| `addCandidateName(name)`                        | Writes candidate name header into the current session         |

### LocalStorage Schema

All data lives under these keys:

```
name, overview, next-steps, pros, cons, mehs, other, notes   ← current session
savedNotes                                                      ← archived interviews (JSON array)
```

---

## Coding Conventions

- **No build pipeline**: Write plain HTML/CSS/ES5-compatible JS. No `import`/`export`, no arrow functions in critical paths unless browser support is confirmed.
- **jQuery for DOM**: All DOM manipulation uses `$()`. Do not mix in `document.querySelector` without reason.
- **LocalStorage as source of truth**: After any `record()` call, localStorage is updated immediately. Always use `localStorage.setItem` / `localStorage.getItem`.
- **Inline event handlers are present in `index.html`**: Some `onclick` handlers live in HTML attributes. Be aware when tracing event flow.
- **No formal commit convention**: Commit messages are short and descriptive; no `feat:` / `fix:` prefixes are required.
- **Typos in constants**: `AVAILBLE_DIMENSIONS` (missing an 'A') is intentional legacy — do not rename unless you update every reference in both `notes.js` and `index.html`.

---

## Interview Templates

The app supports these interview types (keys in the `QUESTIONS` object):

- `technical-pairing` — Code + collaboration assessment
- `technical-screen` — Phone screen with next steps
- `campus-pairing` — Campus interview variant
- `qa-architecture` — Architecture Q&A
- `qa-past-experience` — Experience-focused Q&A
- `qa-leadership` — Leadership assessment
- `sell` — Candidate sell interview
- `lunch` — Informal lunch interview
- `other` — Free-form custom

To add a new interview type: add an entry to `QUESTIONS`, add a corresponding entry to `TEMPLATES_OPTION`, and add the `<option>` to the selector in `index.html`.

---

## Assessment Rubric Dimensions

19 dimensions across 4 categories — these populate the autocomplete in the note input:

**Software Design & Operation**: Analysis, Troubleshooting, Code Fluency, Code Maintainability, Technical Design, Domain Specific Knowledge

**Learning & Teaching**: Curiosity, Awareness, Mentorship

**Team & Collaboration**: Empathy, Communication, Collaboration, Community Building, Team Effectiveness

**Company Alignment**: Economic Empowerment, Understanding Struggle, Seeking Divergent Perspectives, Taking Principled Risks, Inventing and Learning

---

## Constraints and Gotchas

- **No sync**: LocalStorage is per-browser. Notes do not travel between devices or browsers.
- **Data loss is permanent**: `clearNotes()` is irreversible after confirmation. There is no server-side backup.
- **Bootstrap 3 (legacy)**: The project uses Bootstrap 3.3.7, not Bootstrap 4/5. Use `.col-xs-*` / `.col-md-*` grid classes, not `.col-*`.
- **CDN dependencies**: If offline, Bootstrap/jQuery won't load. For fully offline use, the CDN links in `index.html` would need to be replaced with local copies.
- **Single file JS**: All logic is in one file (`js/notes.js`). Do not split into modules without a bundler — the page loads it as a plain `<script>` tag.
- **Jekyll is only for hosting**: `_config.yml` has one line. Do not add Jekyll Liquid templating to HTML — it will break local file:// usage.
