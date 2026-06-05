const { createApp } = Vue;

const STORAGE_SCHEMA_VERSION = 2;
const FIELDS = ['name', 'overview', 'next-steps', 'pros', 'cons', 'mehs', 'other', 'notes'];
const NOTE_FIELDS = FIELDS.filter(field => field !== 'name');

const FIELD_LABELS = {
    overview: 'Overview',
    'next-steps': 'Next Steps',
    pros: 'Pros',
    cons: 'Cons',
    mehs: 'Mehs',
    other: 'Other',
    notes: 'Notes',
};

const SPECIAL_CHARACTERS = {
    '++': 'pros',
    '+': 'pros',
    '--': 'cons',
    '-': 'cons',
    '~': 'mehs',
    '=': 'overview',
};

const PREFIXES = {
    '+': '[+]',
    '++': '[++]',
    '-': '[-]',
    '--': '[--]',
    '~': '[~]',
    '=': '',
};

const DIMENSION_GROUPS = {
    'Ability to design, build, and operate software': [
        'Analysis',
        'Troubleshooting',
        'Code Fluency',
        'Code Maintainability',
        'Technical Design',
        'Domain Specific Knowledge',
    ],
    'Ability to learn and teach': [
        'Curiosity',
        'Awareness',
        'Mentorship',
    ],
    'Ability to work and build a team': [
        'Empathy',
        'Communication',
        'Collaboration',
        'Community Building',
        'Team Effectiveness',
    ],
    'Alignment with company purpose and operating principles': [
        'Economic Empowerment',
        "Understanding Someone's Struggle",
        'Seeking Divergent Perspectives',
        'Taking Principled Risks',
        'Inventing and Learning',
    ],
};

const AVAILBLE_DIMENSIONS = Object.values(DIMENSION_GROUPS).flat();

const QUESTIONS = {
    technical_pairing: [
        {
            title: 'Interview Type',
            value: 'Technical Pairing\n',
            field: 'overview',
        },
        {
            title: 'Hiring Decision',
            value: '',
            field: 'overview',
        },
        {
            title: 'Pros and cons',
            value: '',
            field: 'pros',
        },
        {
            title: 'Did the candidate reach an acceptable solution?',
            value: '',
            field: 'other',
        },
        {
            title: 'How well did the candidate collaborate and communicate?',
            value: '',
            field: 'other',
        },
        {
            title: 'Code',
            value: '```\nEnclose code in triple backticks\n```',
            field: 'other',
        },
        {
            title: 'Additional Notes',
            value: '',
            field: 'notes',
        },
    ],
    technical_screen: [
        {
            title: 'Interview Type',
            value: 'Technical Screen',
            field: 'overview',
        },
        {
            title: 'Hiring Decision',
            value: '',
            field: 'overview',
        },
        {
            title: 'Next Steps',
            value: '',
            field: 'next-steps',
        },
        {
            title: 'Pros and cons',
            value: '',
            field: 'pros',
        },
        {
            title: 'Did the candidate reach an acceptable solution?',
            value: '',
            field: 'other',
        },
        {
            title: 'How well did the candidate collaborate and communicate?',
            value: '',
            field: 'other',
        },
        {
            title: 'Code',
            value: '\n```\nEnclose code in triple backticks\n```',
            field: 'notes',
        },
        {
            title: 'Additional Notes',
            value: '',
            field: 'notes',
        },
    ],
    campus_pairing: [
        {
            title: 'Interview Type',
            value: 'Campus Pairing',
            field: 'overview',
        },
        {
            title: 'Hiring Decision',
            value: '',
            field: 'overview',
        },
        {
            title: 'Pros and cons (include Communication, Collaboration, Code Fluency and Analysis)',
            value: '',
            field: 'pros',
        },
        {
            title: 'Did the candidate reach an acceptable solution? '
                + 'If not, were they on the right track to completing the problem?',
            value: '',
            field: 'other',
        },
        {
            title: 'Code',
            value: '\n```\nEnclose code in triple backticks\n```',
            field: 'other',
        },
        {
            title: 'Additional Notes',
            value: '',
            field: 'notes',
        },
    ],
    other: [],
};

const TEMPLATES_OPTION = {
    title: 'Interview Type',
    prompt: 'Select the type of interview',
    options: ['Technical Pairing', 'Technical Screen', 'Campus Pairing', 'Other'],
};

function keyName(rawName) {
    return rawName.toLowerCase().replace(/ /g, '_').replace(/&/g, '');
}

function createEmptyFields() {
    return Object.fromEntries(FIELDS.map(f => [f, []]));
}

createApp({
    data() {
        return {
            FIELDS,
            NOTE_FIELDS,
            DIMENSION_GROUPS,
            noteText: '',
            selectedInterviewType: TEMPLATES_OPTION.options[0],
            fieldItems: createEmptyFields(),
            currentInterviewName: '',
            currentInterviewType: '',
            currentInterviewStartedAt: '',
            savedNotes: [],
            expandedInterviewKeys: [],
            nextNoteId: 1,
            copyStatusByInterviewKey: {},
            acSuggestions: [],
            acShow: false,
            acActiveIndex: -1,
        };
    },

    computed: {
        interviewTypes() {
            return TEMPLATES_OPTION.options;
        },

        allInterviews() {
            const all = [];
            if (this.currentInterviewName) {
                const currentFields = {};
                NOTE_FIELDS.forEach(f => {
                    currentFields[f] = this.fieldItems[f];
                });
                all.push({
                    schemaVersion: STORAGE_SCHEMA_VERSION,
                    name: this.currentInterviewName,
                    interviewType: this.currentInterviewType || this.selectedInterviewType,
                    startedAt: this.currentInterviewStartedAt,
                    timestamp: 'In Progress',
                    fields: currentFields,
                    isCurrent: true,
                });
            }
            for (let i = this.savedNotes.length - 1; i >= 0; i--) {
                all.push(this.savedNotes[i]);
            }
            return all;
        },
    },

    mounted() {
        this.loadFromStorage();
    },

    methods: {
        loadFromStorage() {
            try {
                const currentInterview = JSON.parse(localStorage.getItem('currentInterview') || 'null');
                if (
                    currentInterview
                    && currentInterview.schemaVersion === STORAGE_SCHEMA_VERSION
                    && currentInterview.status === 'in_progress'
                ) {
                    this.currentInterviewName = currentInterview.name || '';
                    this.currentInterviewType = currentInterview.interviewType || '';
                    this.currentInterviewStartedAt = currentInterview.startedAt || '';
                    NOTE_FIELDS.forEach(field => {
                        this.fieldItems[field] = this.normalizeField(currentInterview.fields && currentInterview.fields[field]);
                    });
                } else if (currentInterview) {
                    this.clearCurrentInterview();
                }
            } catch (e) {
                this.clearCurrentInterview();
            }
            try {
                const savedNotes = JSON.parse(localStorage.getItem('savedNotes') || '[]');
                this.savedNotes = Array.isArray(savedNotes)
                    ? savedNotes.filter(interview => interview && interview.schemaVersion === STORAGE_SCHEMA_VERSION)
                    : [];
            } catch (e) {
                this.savedNotes = [];
            }
        },

        saveField(field) {
            this.saveCurrentInterview();
        },

        saveCurrentInterview() {
            if (!this.currentInterviewName) {
                localStorage.removeItem('currentInterview');
                return;
            }

            const fields = this.currentFieldsSnapshot();

            localStorage.setItem('currentInterview', JSON.stringify({
                schemaVersion: STORAGE_SCHEMA_VERSION,
                name: this.currentInterviewName,
                interviewType: this.currentInterviewType,
                startedAt: this.currentInterviewStartedAt,
                updatedAt: new Date().toISOString(),
                status: 'in_progress',
                fields,
            }));
        },

        submitNote() {
            if (!this.currentInterviewName) return;
            const text = this.noteText.trim();
            if (!text) return;
            this.takeNote(text);
            this.noteText = '';
            this.acShow = false;
            this.acSuggestions = [];
        },

        takeNote(text) {
            const specialChar = Object.keys(SPECIAL_CHARACTERS).find(key => text.startsWith(key));
            if (specialChar) {
                this.record(SPECIAL_CHARACTERS[specialChar], text.substr(specialChar.length).trim(), {
                    marker: PREFIXES[specialChar],
                });
            } else {
                this.record('notes', text, {
                    timestampLabel: this.getTimeStamp(),
                });
            }
        },

        record(field, text, options = {}) {
            if (!this.fieldItems[field]) return;
            this.fieldItems[field].push(this.createNote(text, options));
            this.saveField(field);
        },

        createNote(text, options = {}) {
            return {
                id: options.id || this.createNoteId(),
                text,
                createdAt: options.createdAt || new Date().toISOString(),
                marker: options.marker || '',
                timestampLabel: options.timestampLabel || '',
                kind: options.kind || 'observation',
            };
        },

        createNoteId() {
            const id = 'note-' + Date.now().toString(36) + '-' + this.nextNoteId.toString(36);
            this.nextNoteId += 1;
            return id;
        },

        getTimeStamp() {
            return new Date().toLocaleTimeString();
        },

        clearNotes() {
            if (confirm('Are you sure you want to clear your notes?')) {
                this.clearFields();
                this.saveCurrentInterview();
            }
        },

        clearFields() {
            FIELDS.forEach(field => {
                this.fieldItems[field] = [];
            });
        },

        newInterview() {
            let shouldConcludeCurrentInterview = false;
            if (this.currentInterviewName) {
                shouldConcludeCurrentInterview = confirm(
                    `Conclude the in-progress interview for "${this.currentInterviewName}" before starting a new one?`
                );
                if (!shouldConcludeCurrentInterview) return;
            }

            const name = prompt('Candidate Name?', 'Name');
            if (!name) return;

            if (shouldConcludeCurrentInterview) {
                this.concludeInterview(true);
            }

            this.currentInterviewName = name;
            this.currentInterviewType = this.selectedInterviewType;
            this.currentInterviewStartedAt = new Date().toISOString();
            this.clearFields();

            if (this.selectedInterviewType) {
                this.populateFields(this.selectedInterviewType);
            }

            this.fieldItems['name'].push(this.createNote(name, { kind: 'template' }));
            this.saveField('name');
        },

        concludeInterview(skipConfirmation = false) {
            if (!this.currentInterviewName) return;
            if (skipConfirmation !== true && !confirm(`Conclude interview for "${this.currentInterviewName}"?`)) return;

            const fields = this.currentFieldsSnapshot();
            this.savedNotes.push({
                schemaVersion: STORAGE_SCHEMA_VERSION,
                name: this.currentInterviewName,
                interviewType: this.currentInterviewType,
                startedAt: this.currentInterviewStartedAt,
                timestamp: new Date().toLocaleString(),
                fields,
            });
            localStorage.setItem('savedNotes', JSON.stringify(this.savedNotes));
            this.clearCurrentInterview();
        },

        clearCurrentInterview() {
            this.currentInterviewName = '';
            this.currentInterviewType = '';
            this.currentInterviewStartedAt = '';
            this.clearFields();
            localStorage.removeItem('currentInterview');
        },

        populateFields(interviewType) {
            const questions = QUESTIONS[keyName(interviewType)];
            if (!questions) return;
            for (const question of questions) {
                this.record(question.field, '#### ' + question.title, { kind: 'template' });
                if (question.value) this.record(question.field, question.value, { kind: 'template' });
            }
        },

        normalizeField(value) {
            if (!Array.isArray(value)) return [];
            return value.filter(item => item && typeof item.text === 'string').map(item => ({
                id: item.id || this.createNoteId(),
                text: item.text,
                createdAt: item.createdAt || new Date().toISOString(),
                marker: item.marker || '',
                timestampLabel: item.timestampLabel || '',
                kind: item.kind || 'observation',
            }));
        },

        interviewTypeLabel(interview) {
            if (interview.interviewType) return interview.interviewType;

            const overview = this.normalizeField(interview.fields && interview.fields.overview);
            const typeHeadingIndex = overview.findIndex(item => item.text === '#### Interview Type');
            const typeItem = overview[typeHeadingIndex + 1];
            if (typeItem && typeItem.text.trim()) return typeItem.text.trim();

            return 'Interview type unknown';
        },

        currentFieldsSnapshot() {
            const fields = {};
            NOTE_FIELDS.forEach(field => {
                fields[field] = [...this.fieldItems[field]];
            });
            return fields;
        },

        displayEntry(item) {
            if (!item) return '';
            if (item.timestampLabel) return `${item.timestampLabel} - ${item.text}`;
            if (item.marker) return `${item.marker} ${item.text}`;
            return item.text;
        },

        entryDisplayKind(item) {
            if (!item || typeof item.text !== 'string') return 'note';
            if (/^#{1,6}\s+\S/.test(item.text.trim())) return 'heading';
            if (this.entryCodeText(item) !== null) return 'code';
            return 'note';
        },

        entryHeadingText(item) {
            if (!item || typeof item.text !== 'string') return '';
            return item.text.trim().replace(/^#{1,6}\s+/, '');
        },

        entryCodeText(item) {
            if (!item || typeof item.text !== 'string') return null;
            const text = item.text.trim();
            const match = text.match(/^```[^\n]*\n?([\s\S]*?)\n?```$/);
            return match ? match[1] : null;
        },

        buildInterviewMarkdown(interview) {
            const lines = [
                '# ' + interview.name,
                '',
                'Interview Type: ' + this.interviewTypeLabel(interview),
            ];

            if (interview.startedAt) {
                lines.push('Started: ' + this.formatDateTime(interview.startedAt));
            }

            lines.push('Status: ' + (interview.isCurrent ? 'In Progress' : 'Concluded'));
            lines.push('');

            NOTE_FIELDS.forEach(field => {
                const entries = this.normalizeField(interview.fields && interview.fields[field]);
                if (entries.length === 0) return;

                lines.push('## ' + FIELD_LABELS[field]);
                entries.forEach(entry => {
                    lines.push(this.markdownEntry(entry));
                });
                lines.push('');
            });

            return lines.join('\n').trim() + '\n';
        },

        markdownEntry(entry) {
            if (entry.timestampLabel) return `**${entry.timestampLabel}** - ${entry.text}`;
            if (entry.marker) return `${entry.marker} ${entry.text}`;
            return entry.text;
        },

        formatDateTime(value) {
            const date = new Date(value);
            if (Number.isNaN(date.getTime())) return value;
            return date.toLocaleString();
        },

        markdownFilename(interview) {
            const parts = [
                interview.name || 'interview',
                this.interviewTypeLabel(interview),
            ];
            if (interview.startedAt) {
                const date = new Date(interview.startedAt);
                if (!Number.isNaN(date.getTime())) {
                    parts.push(date.toISOString().slice(0, 10));
                }
            }
            return parts
                .join('-')
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-+|-+$/g, '') + '.md';
        },

        markdownDataUrl(interview) {
            return 'data:text/markdown;charset=utf-8,' + encodeURIComponent(this.buildInterviewMarkdown(interview));
        },

        async copyInterviewMarkdown(interview) {
            const key = this.interviewKey(interview);
            try {
                await navigator.clipboard.writeText(this.buildInterviewMarkdown(interview));
                this.copyStatusByInterviewKey[key] = 'Copied';
            } catch (e) {
                this.copyStatusByInterviewKey[key] = 'Copy failed';
            }
            setTimeout(() => {
                delete this.copyStatusByInterviewKey[key];
            }, 2000);
        },

        interviewKey(interview) {
            if (interview.isCurrent) return 'current';
            const savedIndex = this.savedNotes.indexOf(interview);
            if (savedIndex !== -1) return 'saved-' + savedIndex;
            return [interview.name, interview.timestamp || 'current'].join('|');
        },

        isInterviewExpanded(interview) {
            if (interview.isCurrent) return true;
            return this.expandedInterviewKeys.includes(this.interviewKey(interview));
        },

        toggleInterview(interview) {
            if (interview.isCurrent) return;

            const key = this.interviewKey(interview);
            const index = this.expandedInterviewKeys.indexOf(key);
            if (index === -1) {
                this.expandedInterviewKeys.push(key);
            } else {
                this.expandedInterviewKeys.splice(index, 1);
            }
        },

        updateAutocomplete() {
            if (this.noteText.length < 3) {
                this.acSuggestions = [];
                this.acShow = false;
                return;
            }

            const prefixMatch = this.noteText.match(/^[+\-~]*/);
            const prefix = prefixMatch ? prefixMatch[0] : '';
            const term = this.noteText.replace(/^[+\-~]*\s*/, '');

            if (!term) {
                this.acSuggestions = [];
                this.acShow = false;
                return;
            }

            const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const matcher = new RegExp('^' + escaped, 'i');
            this.acSuggestions = AVAILBLE_DIMENSIONS
                .filter(d => matcher.test(d))
                .map(d => (prefix ? prefix + ' ' : '') + d + ' ');

            this.acShow = this.acSuggestions.length > 0;
            this.acActiveIndex = -1;
        },

        selectSuggestion(suggestion) {
            this.noteText = suggestion;
            this.acShow = false;
            this.acSuggestions = [];
            this.$nextTick(() => this.$refs.noteInput.focus());
        },

        handleKeydown(e) {
            if (!this.acShow) return;

            if (e.key === 'ArrowDown') {
                e.preventDefault();
                this.acActiveIndex = Math.min(this.acActiveIndex + 1, this.acSuggestions.length - 1);
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                this.acActiveIndex = Math.max(this.acActiveIndex - 1, -1);
            } else if (e.key === 'Tab') {
                e.preventDefault();
                const idx = this.acActiveIndex >= 0 ? this.acActiveIndex : 0;
                this.selectSuggestion(this.acSuggestions[idx]);
            } else if (e.key === 'Enter' && this.acActiveIndex >= 0) {
                e.preventDefault();
                this.selectSuggestion(this.acSuggestions[this.acActiveIndex]);
            } else if (e.key === 'Escape') {
                this.acShow = false;
                this.acSuggestions = [];
            }
        },

        handleBlur() {
            setTimeout(() => { this.acShow = false; }, 150);
        },

        deleteInterview(interview) {
            if (!confirm(`Delete interview for "${interview.name}"?`)) return;
            if (interview.isCurrent) {
                this.clearCurrentInterview();
            } else {
                const idx = this.savedNotes.indexOf(interview);
                if (idx !== -1) {
                    this.savedNotes.splice(idx, 1);
                    localStorage.setItem('savedNotes', JSON.stringify(this.savedNotes));
                }
            }
        },
    },
}).mount('#app');
