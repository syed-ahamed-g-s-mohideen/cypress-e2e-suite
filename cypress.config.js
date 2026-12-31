import createBundler from '@bahmutov/cypress-esbuild-preprocessor';
import codeCoverageTask from '@cypress/code-coverage/task';
import { plugin as cypressGrepPlugin } from '@cypress/grep/plugin';
import { defineConfig } from 'cypress';

const isCoverageEnabled = process.env.ENABLE_COVERAGE === 'true';

export default defineConfig({
    viewportWidth: 1366,
    viewportHeight: 768,
    defaultCommandTimeout: 15000,
    pageLoadTimeout: 60000,
    video: false,
    watchForFileChanges: false,
    // Ads and trackers slow the practice sites down and cover their buttons.
    blockHosts: ['*.doubleclick.net', '*.googlesyndication.com', '*.googletagservices.com', '*.googletagmanager.com', '*.google-analytics.com', '*.openxcdn.net', '*.crwdcntrl.net', '*.adtrafficquality.google', '*.delivrfy.cloud'],
    reporter: 'mocha-junit-reporter',
    reporterOptions: { mochaFile: 'cypress/results/junit/[hash].xml' },
    expose: {
        grepOmitFiltered: true,
        coverage: isCoverageEnabled,
    },
    e2e: {
        specPattern: 'cypress/tests/**/*_spec.js',
        /**
         * Adds the bundler, the log task, coverage and test tags to a run.
         * @param {Cypress.PluginEvents} on - Registers what runs in Node.
         * @param {Cypress.PluginConfigOptions} config - The resolved configuration.
         * @returns {Cypress.PluginConfigOptions} The configuration, with what the plugins changed.
         */
        setupNodeEvents(on, config) {
            on('file:preprocessor', createBundler({ tsconfig: 'jsconfig.json' }));
            on('task', {
                /**
                 * Prints a message in the terminal that runs Cypress.
                 * @param {string} message - What to print.
                 * @returns {null} Cypress needs a value from a task.
                 */
                log(message) {
                    console.log(message);
                    return null;
                },
            });
            if (isCoverageEnabled) codeCoverageTask(on, config);
            cypressGrepPlugin(config);
            return config;
        },
    },
});
