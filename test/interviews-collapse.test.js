const assert = require('node:assert/strict');
const { createNotesAppHarness } = require('./helpers/create-notes-app');

const { createInstance } = createNotesAppHarness();
const instance = createInstance();
const currentInterview = { isCurrent: true, name: 'Current' };
const savedInterview = { name: 'Saved', timestamp: '6/5/2026, 10:00:00 AM' };

assert.equal(
    instance.isInterviewExpanded(currentInterview),
    true,
    'current interview should be expanded by default',
);
assert.equal(
    instance.isInterviewExpanded(savedInterview),
    false,
    'saved interviews should be collapsed by default',
);

instance.toggleInterview(savedInterview);
assert.equal(
    instance.isInterviewExpanded(savedInterview),
    true,
    'saved interview should expand after toggling',
);

instance.toggleInterview(savedInterview);
assert.equal(
    instance.isInterviewExpanded(savedInterview),
    false,
    'saved interview should collapse after toggling again',
);

instance.selectedInterviewType = 'Technical Screen';
instance.currentInterviewName = 'Current Candidate';
assert.equal(
    instance.allInterviews[0].interviewType,
    'Technical Screen',
    'current interview header should include the active interview type',
);

instance.currentInterviewType = 'Technical Pairing';
instance.fieldItems.pros.push(instance.createNote('Good decomposition', { marker: '[+]' }));
instance.selectedInterviewType = 'Campus Pairing';
instance.newInterview();
assert.equal(
    instance.savedNotes[0].interviewType,
    'Technical Pairing',
    'saved interview should keep the type it was started with',
);

assert.equal(
    instance.interviewTypeLabel({
        fields: {
            overview: [
                instance.createNote('#### Interview Type', { kind: 'template' }),
                instance.createNote('Campus Pairing', { kind: 'template' }),
            ],
        },
    }),
    'Campus Pairing',
    'existing saved interviews should fall back to the template overview type',
);
