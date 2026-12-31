import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

// Usage: `node cypress/scripts/report.js <folder>`.
const target = process.argv[2] ?? 'report';
const { attempts, flaky, stillFailing } = JSON.parse(readFileSync('cypress/results/summary.json', 'utf8'));
const { total } = JSON.parse(readFileSync('coverage/coverage-summary.json', 'utf8'));
const { GITHUB_SERVER_URL, GITHUB_REPOSITORY, GITHUB_RUN_ID } = process.env;

/**
 * Escapes HTML.
 * @param {string} text - Any text.
 * @returns {string} Escaped text.
 */
const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');

/**
 * Names a spec's final result.
 * @param {string} spec - Spec path.
 * @returns {string} Result label.
 */
function resultOf(spec) {
    if (stillFailing.includes(spec)) return 'failed';
    return flaky.includes(spec) ? 'passed only on the second try' : 'passed';
}

const { tests, cases } = attempts[0];
const specs = Object.entries(Object.groupBy(cases, ({ spec }) => spec));
const sections = specs.map(([spec, list]) => {
    const items = list.map(({ title, state, ms }) => `<li>${escape(title)} <small>${state}, ${(ms / 1000).toFixed(1)} s</small></li>`);
    return `<h2>${escape(spec)}</h2>\n<p>${resultOf(spec)}</p>\n<ul>\n${items.join('\n')}\n</ul>`;
});
const run = GITHUB_RUN_ID ? ` in <a href="${GITHUB_SERVER_URL}/${GITHUB_REPOSITORY}/actions/runs/${GITHUB_RUN_ID}">this run</a>` : '';

mkdirSync(target, { recursive: true });
cpSync('coverage', `${target}/coverage`, { recursive: true });
writeFileSync(`${target}/index.html`, `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Cypress report: the task list</title>
<style>
:root { color-scheme: light dark; }
body { font: 1rem/1.5 system-ui, sans-serif; max-width: 48rem; margin: 2rem auto; padding: 0 1rem; }
h2 { font-size: 1.05rem; margin: 2rem 0 0; overflow-wrap: anywhere; }
p { margin: 0.25rem 0; }
</style>
</head>
<body>
<main>
<h1>Cypress report: the task list</h1>
<p>${attempts[0].passed} of ${tests} tests passed on the first try, on ${new Date().toISOString().slice(0, 10)}${run}.</p>
<p><a href="coverage/index.html">Code coverage</a>: ${total.lines.pct}% of lines and ${total.branches.pct}% of branches.</p>
${sections.join('\n')}
</main>
</body>
</html>
`);
