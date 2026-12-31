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
         * Sets up bundling, logging, coverage and tags.
         * @param {Cypress.PluginEvents} on - Event registrar.
         * @param {Cypress.PluginConfigOptions} config - Resolved configuration.
         * @returns {Cypress.PluginConfigOptions} Updated configuration.
         */
        setupNodeEvents(on, config) {
            on('file:preprocessor', createBundler({ tsconfig: 'jsconfig.json' }));
            on('task', {
                /**
                 * Prints to the runner's terminal.
                 * @param {string} message - Text.
                 * @returns {null} Null, as a task must return a value.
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
