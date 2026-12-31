import { defineConfig } from 'vite';
import istanbul from 'vite-plugin-istanbul';

import { SITES } from '../cypress/support/common/sites.js';

const isCoverageEnabled = process.env.ENABLE_COVERAGE === 'true';

export default defineConfig({
    root: import.meta.dirname,
    server: { port: Number(new URL(SITES.tasks).port), strictPort: true },
    // Instrumented only for coverage, since counters slow the code.
    plugins: isCoverageEnabled ? [istanbul({ cwd: `${import.meta.dirname}/..`, include: 'app/src/**/*.js' })] : [],
});
