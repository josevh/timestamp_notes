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
├── js/notes.js         # All application logic (constants, Vue app, methods)
├── css/notes.css       # Custom styles
└── _config.yml         # Jekyll config (single line: theme)
```

There are no subdirectories to create, no build artifacts, and no package manager files.

---

## Tech Stack

| Layer      | Technology                                      |
|------------|-------------------------------------------------|
| HTML       | HTML5, Bootstrap 5.3.8 + Bootstrap Icons 1.11.3 (via CDN) |
| JavaScript | Vue 3 (via CDN, `vue.global.prod.js`)           |
| Storage    | Browser LocalStorage                            |
| Hosting    | GitHub Pages + Jekyll                           |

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

### Key Methods (Vue app)

| Method                          | What it does                                                       |
|---------------------------------|--------------------------------------------------------------------|
| `takeNote(text)`                | Parses input prefix, routes to correct field                       |
| `record(field, text, prefix)`   | Appends entry to field with optional prefix; saves to LocalStorage |
| `getTimeStamp()`                | Returns locale time string                                         |
| `clearNotes()` / `clearFields()`| Wipes current session data (with confirmation dialog)              |
| `newInterview()`                | Archives current notes, prompts for candidate name, loads template |
| `populateFields(interviewType)` | Auto-fills form fields from interview template                     |
| `deleteInterview(interview)`    | Deletes an interview (current or saved) with confirmation          |
| `updateAutocomplete()`          | Filters `AVAILBLE_DIMENSIONS` by current input prefix + term       |
| `selectSuggestion(suggestion)`  | Commits autocomplete selection into the input                      |
| `loadFromStorage()`             | Hydrates Vue state from LocalStorage on mount                      |

### LocalStorage Schema

All data lives under these keys:

```
name, overview, next-steps, pros, cons, mehs, other, notes   ← current session
savedNotes                                                      ← archived interviews (JSON array)
```

---

## Coding Conventions

- **No build pipeline**: Write plain HTML/CSS/modern JS. No `import`/`export`. The page loads `notes.js` as a plain `<script>` tag — no bundler.
- **Vue 3 for reactivity and DOM**: All state lives in the Vue `data()` object; all DOM updates go through Vue's template bindings (`v-model`, `v-for`, `@click`, etc.). Do not use `document.querySelector` or direct DOM manipulation.
- **LocalStorage as source of truth**: After any `record()` call, localStorage is updated immediately. Always use `localStorage.setItem` / `localStorage.getItem`.
- **Events in templates**: All event handlers are Vue directives (`@click`, `@submit`, `@input`) in `index.html`. There are no `onclick` HTML attributes.
- **No formal commit convention**: Commit messages are short and descriptive; no `feat:` / `fix:` prefixes are required.
- **Typo in constant name**: `AVAILBLE_DIMENSIONS` (missing an 'A') is intentional legacy — do not rename without updating every reference.

---

## Interview Templates

The app supports these interview types (keys in the `QUESTIONS` object, using snake_case):

- `technical_pairing` — Code + collaboration assessment
- `technical_screen` — Phone screen with next steps
- `campus_pairing` — Campus interview variant
- `other` — Free-form, no pre-populated prompts

The `keyName()` helper converts the dropdown label to the `QUESTIONS` key (lowercase, spaces → underscores, `&` removed).

To add a new interview type: add an entry to `QUESTIONS`, add the display label to `TEMPLATES_OPTION.options`, and the selector will pick it up automatically (no change to `index.html` needed).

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
- **Data loss is permanent**: `clearNotes()` and `deleteInterview()` are irreversible after confirmation. There is no server-side backup.
- **Bootstrap 5**: The project uses Bootstrap 5.3.8. Use `.col-*` grid classes (not `.col-xs-*` / `.col-md-*` from Bootstrap 3).
- **CDN dependencies**: If offline, Bootstrap/Vue won't load. For fully offline use, the CDN links in `index.html` would need to be replaced with local copies.
- **Single file JS**: All logic is in one file (`js/notes.js`). Do not split into modules without a bundler — the page loads it as a plain `<script>` tag.
- **Jekyll is only for hosting**: `_config.yml` has one line. Do not add Jekyll Liquid templating to HTML — it will break local file:// usage.
