# Cypress end-to-end suite

[![Tests](https://github.com/syed-ahamed-g-s-mohideen/cypress-e2e-suite/actions/workflows/tests.yml/badge.svg)](https://github.com/syed-ahamed-g-s-mohideen/cypress-e2e-suite/actions/workflows/tests.yml)

A small Cypress suite with page objects, shared components, tags, code coverage and reruns that report flaky specs.
It needs no account and no key.

| Module | Runs against | What it covers |
|---|---|---|
| `tasks` | the small app in [`app/`](app) | add, complete, delete, filter, saved data, refused titles, **code coverage** |
| `shop` | [Toolshop](https://practicesoftwaretesting.com) | search, sort, filter, stock, cart, contact form |
| `records` | [DemoQA](https://demoqa.com/webtables) | add, edit, delete and search records, refused forms |
| `files` | [The Internet](https://the-internet.herokuapp.com) | upload, download, sortable table |
| `accessibility` | all of them | critical and serious axe rules |

## Run it

Needs Google Chrome, and Node 22.22, 24.15 or 26 and later (Cypress 16 does not support Node 25).

```bash
npm install
npm run cy:open         # pick a spec and watch it
npm run cy:run          # everything
npm run cy:smoke        # critical paths
npm run cy:regression   # the rest
npm run cy:a11y         # accessibility
npm run cy:coverage     # the task list, with a coverage report in coverage/index.html
npm run lint
```

Every `cy:` command starts the task list on port 5180 and stops it at the end.

One spec, without reruns:

```bash
npm run cy:run -- --spec cypress/tests/shop/shop_cart_spec.js --reruns 0
```

## How it is organised

```text
app/                                        the task list, a small app to measure coverage on
cypress/
  tests/<module>/<module>_<topic>_spec.js   what is tested, as steps
  support/pages/<name>Page/                 one page: its selectors and what a user can do on it
  support/components/<name>/                parts that several pages share (table, toaster, accessibility)
  support/utils, support/common             tags, option checks, test data, site addresses
  scripts/run.js                            runs, reruns failed specs, writes the summary
```

- A spec never calls `cy`. It calls page objects, so a changed page is fixed in one place. A lint rule enforces it.
- A page has one `configure...` method for each form or panel. It takes what to do as an object and leaves out what
  is not named. `check...` methods take what is expected in the same way, and refuse an unknown or empty object.
- A page gets shared actions from components. `attachComponent` adds a component's methods to a page and refuses two
  methods with the same name.
- A list of cases is a named constant looped with `forEach`, as in `shop_contact_spec.js`.
- Tests make their own data (`uniqueName`) and never rely on another test or on today's stock.
- What the site returns can be controlled. `shopPage.open({ products })` decides the product list, and
  `contactPage.open({ stubSend: true })` keeps test messages from reaching the site.
- Only failed specs run again. A spec that passes on the rerun is listed as flaky in
  `cypress/results/summary.json`, added to `GITHUB_STEP_SUMMARY` with a `::warning::` annotation, and the first
  failure's screenshots stay in `cypress/attempts/`. Pass `--fail-on-flaky` to fail when any spec is flaky.

## Code coverage

Coverage needs the app's own source, which a public site does not give, so it is measured on the task list only.
`cy:coverage` makes Vite add Istanbul counters to `app/src`, and `@cypress/code-coverage` collects them after each test.
The run fails when statements, branches, functions or lines fall below 95% (`.nycrc.json`).

## Lint

ESLint checks the Cypress, SonarJS, import and formatting rules, and JSDoc: every function, class, constructor,
method, hook and test needs a comment, and every parameter and destructured option needs a description.

## Continuous integration

GitHub Actions runs lint and every spec of the task list, with coverage, on every push. The public sites can be slow
or down, which says nothing about a commit, so `files`, `records`, `accessibility_files_spec.js` and
`accessibility_records_spec.js` run weekly or by hand. The shop blocks GitHub's servers (403), so the `shop` specs and
`accessibility_shop_spec.js` run only from a developer machine (last passed locally on 2026-12-31).

`cypress/scripts/report.js` turns the run on `main` into a page with every test and the coverage. It is published once
GitHub Pages is switched on for the repository.

## Limits

- The public sites belong to others. When one is down or changes, its tests fail.
- The upload test leaves one small text file on The Internet, where everyone can see it.
- Sign-in and payment are left out on purpose.
- The public sites break a few known accessibility rules. They are listed by rule in `accessibility_<site>_spec.js`
  and skipped there; the task list has no exceptions.
