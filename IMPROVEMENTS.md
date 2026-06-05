• Here are the improvements I’d prioritize, especially if I were designing this from scratch.

  Highest Value

  1. Editable structured notes
     Right now entries are appended as HTML-ish strings. I’d model each note as { id, field, text, prefix, timestamp, dimension?, createdAt }, then render it.
     That unlocks edit/delete/reorder, safer rendering, export formatting, filtering, and less brittle storage.

  2. Replace prompt() / confirm() flows
     Candidate setup, concluding interviews, clearing notes, and deleting interviews should use Bootstrap modals. The current browser dialogs work, but they
     interrupt flow and make it harder to add details like candidate role, interviewer, date, interview type, or confirmation context.

  3. Better interview workspace layout
     I’d make the active interview the primary workspace:
      - top compact toolbar: candidate, interview type, elapsed time, conclude
      - central quick note input
      - field columns/sections below: Overview, Pros, Cons, Mehs, Next Steps, Notes
      - archived interviews as a secondary sidebar or collapsible history section

  4. Export/copy support
     Interviewers probably need to paste final feedback elsewhere. Add:
      - copy formatted summary
      - copy markdown
      - export JSON backup
      - import JSON restore

  5. Markdown rendering, safely
     Templates already use markdown-like headings and code fences, but the app stores innerHtml and renders with v-html. From scratch, I’d store plain text and
     render markdown through a small sanitizer-backed renderer, or keep plain text and format known fields explicitly. v-html is risky and makes editing
     harder.

  Workflow Improvements
  6. Autosave status and recovery
  LocalStorage is fine for this app, but show “Saved” / “Unsaved” / “Last saved at …”. Add a storage version so future schema changes can migrate cleanly.

  7. Rubric-aware tagging
     Autocomplete is useful, but I’d make rubric dimensions first-class tags. Example: typing + Communication candidate clarified tradeoffs records:
      - field: pros
      - dimension: Communication
      - text: candidate clarified tradeoffs

  8. Decision builder
     Add a small final assessment area:
      - hiring decision
      - confidence
      - strongest signals
      - concerns
      - next steps

     This could generate a concise final summary from the structured notes without needing AI.

  9. Keyboard-first commands
     Keep the prefix model, but make it more complete:
      - + pro
      - - con
      - ~ mixed
      - = overview
      - > next step
      - / command palette
      - Ctrl/Cmd+Enter take note
      - Esc clear input

  10. Search/filter archived interviews
     Saved interviews will get noisy quickly. Add search by candidate, type, date, rubric dimension, and decision.

  Technical Direction From Scratch
  I’d still keep it static and backend-free, but I’d split responsibilities:

  - index.html: shell and Vue mount
  - js/storage.js: LocalStorage load/save/migrations
  - js/models.js: field names, templates, rubric dimensions
  - js/app.js: Vue app behavior
  - css/notes.css: layout and Bootstrap overrides

  No bundler is required, but separating files would make the app easier to reason about. If the app grew much beyond this, I’d move to Vite + Vue single-file
  components, but for GitHub Pages and local file usage, plain browser scripts are a reasonable constraint.

  First Increment I’d Build
  The best first improvement is a structured note model plus copy/export. That gives the most future leverage without changing the whole UI at once. After
  that, I’d replace dialogs with modals and improve the active interview layout.