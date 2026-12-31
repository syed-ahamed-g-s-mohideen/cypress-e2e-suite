import { spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { appendFileSync, existsSync, globSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { createServer as createHttpServer } from 'node:http';
import { parseArgs } from 'node:util';

import cypress from 'cypress';
import { createServer as createViteServer } from 'vite';

import { SITES } from '../support/common/sites.js';

const ATTEMPTS_DIR = 'cypress/attempts';
const OUTPUT_DIRS = [ATTEMPTS_DIR, 'cypress/results', 'cypress/screenshots', '.nyc_output', 'coverage'];
const SPEC_PATTERN = 'cypress/tests/**/*_spec.js';
// Every spec of the app in this repository. One start keeps the reports of all of them.
const COVERAGE_SPECS = 'cypress/tests/tasks/*_spec.js,cypress/tests/accessibility/accessibility_tasks_spec.js';

const { values } = parseArgs({
    options: {
        tag: { type: 'string' },
        spec: { type: 'string' },
        open: { type: 'boolean', default: false },
        coverage: { type: 'boolean', default: false },
        reruns: { type: 'string', default: '1' },
        'fail-on-flaky': { type: 'boolean', default: false },
    },
});

/**
 * Moves the finished attempt's reports and screenshots aside, since Cypress deletes them before the next run.
 * @param {number} attempt - Its number, 0 for the first run.
 */
function keepEvidence(attempt) {
    const target = `${ATTEMPTS_DIR}/attempt-${attempt}`;
    mkdirSync(target, { recursive: true });
    for (const [from, to] of [['cypress/results/junit', 'junit'], ['cypress/screenshots', 'screenshots']]) {
        if (existsSync(from)) renameSync(from, `${target}/${to}`);
    }
}

/**
 * Lists the specs that hold a test with one of the tags, so the others are never opened.
 * @param {string} tags - Tags separated by spaces, e.g. `@smoke @regression`.
 * @returns {string} Spec paths separated by commas.
 */
function specsWithTag(tags) {
    const requested = tags.trim().split(/\s+/).filter(Boolean);
    const constants = new Set(requested.map((tag) => `TEST_TAG_${tag.replace(/^@/, '').toUpperCase()}`));
    const literals = requested.flatMap((tag) => [`'${tag}'`, `"${tag}"`]);
    return globSync(SPEC_PATTERN).filter((file) => {
        const source = readFileSync(file, 'utf8');
        const matchesConstant = (source.match(/\bTEST_TAG_[A-Z0-9_]+\b/g) ?? []).some((token) => constants.has(token));
        return matchesConstant || literals.some((literal) => source.includes(literal));
    }).join(',');
}

/**
 * Runs Cypress once.
 * @param {string} [spec] - Specs to run, separated by commas. Every spec when left out.
 * @returns {Promise<{tests: number, passed: number, specs: string[], cases: Array<{spec: string, title: string, state: string, ms: number}>, failed: Array<{spec: string, error: string}>}>} How many tests ran and passed, the specs run, each test, and the specs that failed.
 */
async function runOnce(spec) {
    const results = await cypress.run({ browser: 'chrome', spec, expose: values.tag ? { grepTags: values.tag } : {} });
    if (results.status === 'failed') throw new Error(results.message);
    return {
        tests: results.totalTests,
        passed: results.totalPassed,
        specs: results.runs.map((run) => run.spec.relative.replaceAll('\\', '/')),
        cases: results.runs.flatMap((run) => run.tests.map(({ title, state, duration }) => ({
            spec: run.spec.relative.replaceAll('\\', '/'),
            title: title.join(', '),
            state,
            ms: duration,
        }))),
        failed: results.runs.filter((run) => run.stats.failures > 0).map((run) => ({
            spec: run.spec.relative.replaceAll('\\', '/'),
            error: run.tests.find((test) => test.displayError)?.displayError.split('\n').filter(Boolean).slice(0, 8).join('\n    ') ?? run.error,
        })),
    };
}

/**
 * Chooses the specs of this run.
 * @returns {string|undefined} Spec paths separated by commas, or undefined for every spec.
 */
function chooseSpecs() {
    if (values.spec) return values.spec;
    if (values.coverage) return COVERAGE_SPECS;
    return values.tag ? specsWithTag(values.tag) : undefined;
}

/**
 * Compares the coverage with the limits in `.nycrc.json`, after the tests passed.
 * @returns {number} The exit code: 1 when a limit is missed.
 */
function checkCoverage() {
    return spawnSync(process.execPath, ['node_modules/nyc/bin/nyc.js', 'check-coverage'], { stdio: 'inherit' }).status ?? 1;
}

/**
 * Formats an error's first line for a Markdown table cell.
 * @param {string} [error] - The error text.
 * @returns {string} The error on one line, or a dash when empty.
 */
function formatCell(error) {
    if (!error) return '—';
    return error.split('\n')[0].trim().replaceAll('|', '\\|');
}

/**
 * Builds one summary row per spec across all attempts.
 * @param {Array<{specs: string[], failed: Array<{spec: string, error: string}>}>} attempts - All attempts of the run.
 * @param {string[]} flaky - Specs that failed once and passed on a rerun.
 * @param {string[]} stillFailing - Specs that still failed after the last rerun.
 * @returns {Array<{spec: string, status: string, attempts: number, firstError: string}>} One entry per spec.
 */
function buildSpecSummary(attempts, flaky, stillFailing) {
    const specs = [...new Set(attempts.flatMap((attempt) => attempt.specs))];
    return specs.map((spec) => {
        let status = 'passed';
        if (stillFailing.includes(spec)) status = 'failed';
        else if (flaky.includes(spec)) status = 'flaky';
        return {
            spec,
            status,
            attempts: attempts.filter((attempt) => attempt.specs.includes(spec)).length,
            firstError: attempts.flatMap((attempt) => attempt.failed).find((item) => item.spec === spec)?.error ?? '',
        };
    });
}

/**
 * Appends a Markdown table of spec results to `GITHUB_STEP_SUMMARY` when running in GitHub Actions.
 * @param {Array<{tests: number, passed: number, specs: string[], failed: Array<{spec: string, error: string}>}>} attempts - All attempts of the run.
 * @param {string[]} flaky - Specs that failed once and passed on a rerun.
 * @param {string[]} stillFailing - Specs that still failed after the last rerun.
 */
function writeStepSummary(attempts, flaky, stillFailing) {
    const summaryPath = process.env.GITHUB_STEP_SUMMARY;
    if (!summaryPath) return;
    const rows = buildSpecSummary(attempts, flaky, stillFailing)
        .map(({ spec, status, attempts: count, firstError }) => `| \`${spec}\` | ${status} | ${count} | ${formatCell(firstError)} |`);
    const lines = [
        '### Cypress summary',
        '',
        `First run: ${attempts[0].passed} of ${attempts[0].tests} tests passed`,
        '',
        '| Spec | Status | Attempts | First error |',
        '|---|---|---|---|',
        ...rows,
        '',
    ];
    appendFileSync(summaryPath, `${lines.join('\n')}\n`);
}

/**
 * Runs the specs, reruns the failed ones and writes the summary.
 * @returns {Promise<number>} The exit code: 1 when a spec still fails, or is flaky with `--fail-on-flaky`.
 */
async function runWithReruns() {
    OUTPUT_DIRS.forEach((directory) => rmSync(directory, { recursive: true, force: true }));
    const reruns = Number(values.reruns);
    const specs = chooseSpecs();
    if (specs === '') throw new Error(`No spec has a test tagged ${values.tag}.`);
    const attempts = [await runOnce(specs)];
    if (attempts[0].tests === 0) throw new Error('No test matched the tag or spec.');

    // Only the failed specs run again. A spec that passes on a rerun is reported as flaky, not hidden.
    while (attempts.at(-1).failed.length && attempts.length <= reruns) {
        keepEvidence(attempts.length - 1);
        attempts.push(await runOnce(attempts.at(-1).failed.map(({ spec }) => spec).join(',')));
    }

    const stillFailing = attempts.at(-1).failed.map(({ spec }) => spec);
    const flaky = attempts[0].failed.map(({ spec }) => spec).filter((spec) => !stillFailing.includes(spec));
    mkdirSync('cypress/results', { recursive: true });
    writeFileSync('cypress/results/summary.json', JSON.stringify({ tag: values.tag ?? 'all', attempts, flaky, stillFailing }, null, 2));
    writeStepSummary(attempts, flaky, stillFailing);

    console.log(`\nFirst run: ${attempts[0].passed} of ${attempts[0].tests} tests passed`);
    if (flaky.length) {
        console.log(`Passed only on a rerun (flaky): ${flaky.join(', ')}`);
        flaky.forEach((spec) => console.log(`::warning file=${spec},title=Flaky spec::${spec} passed only on a rerun.`));
    }
    attempts.at(-1).failed.forEach(({ spec, error }) => console.log(`Still failing: ${spec}\n    ${error}`));
    if (stillFailing.length) return 1;
    if (values['fail-on-flaky'] && flaky.length) return 1;
    return values.coverage ? checkCoverage() : 0;
}

/**
 * Opens the Cypress app and waits until it is closed.
 * @returns {Promise<number>} The exit code.
 */
async function openCypress() {
    await cypress.open({ testingType: 'e2e' });
    return 0;
}

// Read by the Cypress and Vite configs.
process.env.ENABLE_COVERAGE = String(values.coverage);
// Vite's own server ends this process when the terminal's input closes, so the app is served from ours.
const vite = await createViteServer({ configFile: 'app/vite.config.js', server: { middlewareMode: true, hmr: false } });
const app = createHttpServer(vite.middlewares).listen(new URL(SITES.tasks).port);
await once(app, 'listening');
// A run that ends early counts as failed.
process.exitCode = 1;
try {
    process.exitCode = values.open ? await openCypress() : await runWithReruns();
} finally {
    app.close();
    await vite.close();
}
