const assert = require('node:assert/strict');
const { createNotesAppHarness } = require('./helpers/create-notes-app');

const { context, createInstance } = createNotesAppHarness();

const structured = createInstance();
structured.currentInterviewName = 'Ada Lovelace';
structured.currentInterviewType = 'Technical Pairing';
structured.currentInterviewStartedAt = '2026-06-05T17:00:00.000Z';

structured.takeNote('+ Communication clarified tradeoffs');
assert.deepEqual(
    Object.keys(structured.fieldItems.pros[0]).sort(),
    ['createdAt', 'id', 'kind', 'marker', 'text', 'timestampLabel'].sort(),
    'recorded notes should use the structured note shape',
);
assert.equal(structured.fieldItems.pros[0].text, 'Communication clarified tradeoffs');
assert.equal(structured.fieldItems.pros[0].marker, '[+]');
assert.equal(structured.fieldItems.pros[0].timestampLabel, '');
assert.equal(structured.fieldItems.pros[0].kind, 'observation');

structured.takeNote('Candidate narrated their debugging process');
assert.equal(
    structured.fieldItems.notes[0].text,
    'Candidate narrated their debugging process',
    'unprefixed notes should route to the chronological notes field',
);
assert.match(
    structured.fieldItems.notes[0].timestampLabel,
    /\d{1,2}:\d{2}:\d{2}/,
    'unprefixed notes should keep a timestamp label',
);

const markdown = structured.buildInterviewMarkdown(structured.allInterviews[0]);
assert.match(markdown, /^# Ada Lovelace/);
assert.match(markdown, /Interview Type: Technical Pairing/);
assert.match(markdown, /Status: In Progress/);
assert.match(markdown, /## Pros\n\[\+\] Communication clarified tradeoffs/);
assert.match(markdown, /## Notes\n\*\*\d{1,2}:\d{2}:\d{2}.*\*\* - Candidate narrated their debugging process/);
assert.doesNotMatch(markdown, /## Cons/, 'empty fields should be omitted from Markdown');

assert.equal(
    structured.entryDisplayKind(structured.createNote('#### Hiring Decision', { kind: 'template' })),
    'heading',
    'template Markdown headings should render as HTML headings in the app',
);
assert.equal(
    structured.entryHeadingText(structured.createNote('#### Hiring Decision', { kind: 'template' })),
    'Hiring Decision',
    'heading display text should remove Markdown heading markers',
);
assert.equal(
    structured.entryDisplayKind(structured.createNote('```\nfunction add(a, b) {\n    return a + b;\n}\n```', { kind: 'template' })),
    'code',
    'fenced code blocks should render as HTML code blocks in the app',
);
assert.equal(
    structured.entryCodeText(structured.createNote('```\nfunction add(a, b) {\n    return a + b;\n}\n```', { kind: 'template' })),
    'function add(a, b) {\n    return a + b;\n}',
    'code display text should remove surrounding fences',
);
assert.equal(
    structured.entryDisplayKind(structured.fieldItems.pros[0]),
    'note',
    'ordinary observations should render as note rows',
);

assert.equal(
    structured.markdownFilename({
        name: 'Ada Lovelace!',
        interviewType: 'Technical Pairing',
        startedAt: '2026-06-05T17:00:00.000Z',
    }),
    'ada-lovelace-technical-pairing-2026-06-05.md',
    'Markdown filenames should be lowercase, hyphenated, and date-stamped',
);

assert.match(
    decodeURIComponent(structured.markdownDataUrl(structured.allInterviews[0])),
    /^data:text\/markdown;charset=utf-8,# Ada Lovelace/,
    'export links should contain encoded Markdown data',
);

let copiedText = '';
context.navigator.clipboard.writeText = text => {
    copiedText = text;
    return Promise.resolve();
};

structured.copyInterviewMarkdown(structured.allInterviews[0]).then(() => {
    assert.equal(copiedText, markdown, 'copy action should write the Markdown export to the clipboard');
    assert.equal(
        structured.copyStatusByInterviewKey.current,
        'Copied',
        'copy action should set visible success status for the interview card',
    );
}).catch(error => {
    console.error(error);
    process.exitCode = 1;
});
