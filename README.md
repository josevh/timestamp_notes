# Timestamp Notes

A lightweight, browser-based note-taking tool for software engineering interviews. Notes are saved automatically in `localStorage` — no server required.

## Setup

Open `index.html` directly in a browser, or serve via GitHub Pages. No build step needed.

## Taking Notes

Type in the input field and press **Take Note** (or Enter). Notes are timestamped and appended to the active candidate's section.

### Shorthand prefixes

Prefix your note with a special character to route it to the right section:

| Prefix | Section   | Rendered as  |
|--------|-----------|--------------|
| `+`    | Pros      | `[+]`        |
| `++`   | Pros      | `[++]`       |
| `-`    | Cons      | `[-]`        |
| `--`   | Cons      | `[--]`       |
| `~`    | Mehs      | `[~]`        |
| `=`    | Overview  | *(no prefix)*|
| *(none)* | Notes   | timestamped  |

**Example:** typing `+ Strong communication skills` adds a pro; typing `= Senior engineer, 5 YOE` adds to the overview.

### Dimension autocomplete

After a prefix (or from a blank note), type at least 3 characters of a dimension name (e.g. `+ Col`) and the field will autocomplete. Press **Tab** or **Enter** to accept the suggestion.

## Interview Templates

Select an interview type from the dropdown and click **New Interview**. This will:

1. Prompt you for the candidate's name.
2. Archive the current notes into the **Saved Notes** section below.
3. Clear the active area.
4. Pre-populate structured prompts for the selected interview type.

Available types: `Technical Pairing`, `Technical Screen`, `Campus Pairing`, `Other`.

## Clearing Notes

**Clear Note** wipes the active notes area (with a confirmation prompt). Saved notes are not affected.

## Deleting Interviews

Each interview card has a trash icon (🗑) in the header. Clicking it confirms before deleting. Deleting the current (in-progress) interview also clears the active session.

## Configuration

All configuration lives in the top of `js/notes.js`. To update dimensions or group headings, edit `DIMENSION_GROUPS`:

```js
const DIMENSION_GROUPS = {
    'Group heading': [
        'Dimension A',
        'Dimension B',
    ],
    // ...
};
```

Changes automatically apply to both the reference table and the autocomplete.

## Persistence

Notes are stored in `localStorage` under the field names (`name`, `overview`, `pros`, `cons`, `mehs`, `other`, `notes`, `savedNotes`). They persist across page refreshes in the same browser. Clearing browser storage will erase them.
