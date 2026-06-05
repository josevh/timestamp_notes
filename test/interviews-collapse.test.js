const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'js', 'notes.js'), 'utf8');
let appConfig;

const context = {
    Vue: {
        createApp(config) {
            appConfig = config;
            return { mount() {} };
        },
    },
    localStorage: {
        getItem() { return null; },
        setItem() {},
        removeItem() {},
    },
    confirm() { return true; },
    prompt() { return 'Next Candidate'; },
    setTimeout,
    Date,
};

vm.createContext(context);
vm.runInContext(source, context);

function createInstance() {
    const instance = appConfig.data();
    Object.assign(instance, appConfig.methods);
    Object.entries(appConfig.computed).forEach(([name, getter]) => {
        Object.defineProperty(instance, name, {
            get() {
                return getter.call(instance);
            },
        });
    });
    return instance;
}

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
instance.fieldItems.pros.push({ innerHtml: '[+] Good decomposition' });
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
                { innerHtml: '<br/>' },
                { innerHtml: '#### Interview Type' },
                { innerHtml: 'Campus Pairing' },
            ],
        },
    }),
    'Campus Pairing',
    'existing saved interviews should fall back to the template overview type',
);
