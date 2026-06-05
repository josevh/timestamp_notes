const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function createNotesAppHarness() {
    const source = fs.readFileSync(path.join(__dirname, '..', '..', 'js', 'notes.js'), 'utf8');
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
        navigator: {
            clipboard: {
                writeText() {
                    return Promise.resolve();
                },
            },
        },
        URL: {
            createObjectURL() {
                return 'blob:test';
            },
            revokeObjectURL() {},
        },
        Blob,
    };

    vm.createContext(context);
    vm.runInContext(source, context);

    return {
        context,
        createInstance() {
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
        },
    };
}

module.exports = {
    createNotesAppHarness,
};
