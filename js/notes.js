const { createApp } = Vue;

const FIELDS = ['name', 'overview', 'next-steps', 'pros', 'cons', 'mehs', 'other', 'notes'];

const SPECIAL_CHARACTERS = {
    '++': 'pros',
    '+': 'pros',
    '--': 'cons',
    '-': 'cons',
    '~': 'mehs',
    '=': 'overview',
};

const PREFIXES = {
    '+': '[+] ',
    '++': '[++] ',
    '-': '[-] ',
    '--': '[--]',
    '~': '[~] ',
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

createApp({
    data() {
        return {
            FIELDS,
            DIMENSION_GROUPS,
            noteText: '',
            selectedInterviewType: TEMPLATES_OPTION.options[0],
            fieldItems: Object.fromEntries(FIELDS.map(f => [f, []])),
            currentInterviewName: '',
            currentInterviewType: '',
            savedNotes: [],
            expandedInterviewKeys: [],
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
                FIELDS.forEach(f => {
                    if (f !== 'name') currentFields[f] = this.fieldItems[f];
                });
                all.push({
                    name: this.currentInterviewName,
                    interviewType: this.currentInterviewType || this.selectedInterviewType,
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
            FIELDS.forEach(field => {
                try {
                    const stored = localStorage.getItem(field);
                    if (stored) {
                        const parsed = JSON.parse(stored);
                        this.fieldItems[field] = Array.isArray(parsed) ? parsed : [];
                    }
                } catch (e) {
                    this.fieldItems[field] = [];
                }
            });
            try {
                this.savedNotes = JSON.parse(localStorage.getItem('savedNotes') || '[]');
            } catch (e) {
                this.savedNotes = [];
            }
        },

        saveField(field) {
            localStorage.setItem(field, JSON.stringify(this.fieldItems[field]));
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
                this.record(SPECIAL_CHARACTERS[specialChar], text.substr(specialChar.length).trim(), PREFIXES[specialChar]);
            } else {
                this.record('notes', text, `<b>${this.getTimeStamp()}</b> - `);
            }
        },

        record(field, text, prefix = '') {
            this.fieldItems[field].push({ innerHtml: prefix + text });
            this.saveField(field);
        },

        getTimeStamp() {
            return new Date().toLocaleTimeString();
        },

        clearNotes() {
            if (confirm('Are you sure you want to clear your notes?')) {
                this.clearFields();
            }
        },

        clearFields() {
            FIELDS.forEach(field => {
                this.fieldItems[field] = [];
                localStorage.removeItem(field);
            });
        },

        newInterview() {
            const name = prompt('Candidate Name?', 'Name');
            if (!name) return;

            if (this.currentInterviewName) {
                const fieldData = {};
                FIELDS.forEach(field => {
                    if (field !== 'name') fieldData[field] = [...this.fieldItems[field]];
                });
                this.savedNotes.push({
                    name: this.currentInterviewName,
                    interviewType: this.currentInterviewType,
                    timestamp: new Date().toLocaleString(),
                    fields: fieldData,
                });
                localStorage.setItem('savedNotes', JSON.stringify(this.savedNotes));
            }

            this.currentInterviewName = name;
            this.currentInterviewType = this.selectedInterviewType;
            this.clearFields();

            if (this.selectedInterviewType) {
                this.populateFields(this.selectedInterviewType);
            }

            this.fieldItems['name'].push({ innerHtml: '<strong>' + name + '</strong>' });
            this.saveField('name');
        },

        populateFields(interviewType) {
            const questions = QUESTIONS[keyName(interviewType)];
            if (!questions) return;
            for (const question of questions) {
                this.record(question.field, '<br/>');
                this.record(question.field, '#### ' + question.title);
                if (question.value) this.record(question.field, question.value);
            }
        },

        normalizeField(value) {
            if (Array.isArray(value)) return value;
            if (typeof value === 'string' && value.trim()) {
                return [{ innerHtml: value }];
            }
            return [];
        },

        interviewTypeLabel(interview) {
            if (interview.interviewType) return interview.interviewType;

            const overview = this.normalizeField(interview.fields && interview.fields.overview);
            const typeHeadingIndex = overview.findIndex(item => item.innerHtml === '#### Interview Type');
            const typeItem = overview[typeHeadingIndex + 1];
            if (typeItem && typeItem.innerHtml.trim()) return typeItem.innerHtml.trim();

            return 'Interview type unknown';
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
                this.currentInterviewName = '';
                this.clearFields();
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
