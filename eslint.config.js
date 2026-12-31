import js from '@eslint/js';
import stylistic from '@stylistic/eslint-plugin';
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript';
import cypress from 'eslint-plugin-cypress';
import importPlugin from 'eslint-plugin-import-x';
import jsdoc from 'eslint-plugin-jsdoc';
import simpleImportSort from 'eslint-plugin-simple-import-sort';
import sonarjs from 'eslint-plugin-sonarjs';
import unusedImports from 'eslint-plugin-unused-imports';
import globals from 'globals';

// Hooks and tests need a comment as much as a method does.
const TEST_BLOCKS = 'ExpressionStatement > CallExpression[callee.name=/^(it|before|beforeEach|after|afterEach)$/]';
// Every function and class says what it is for.
const REQUIRED_JSDOC = {
    ArrowFunctionExpression: true,
    ClassDeclaration: true,
    ClassExpression: true,
    FunctionDeclaration: true,
    FunctionExpression: true,
    MethodDefinition: true,
};
// A constructor without parameters needs a comment too.
const JSDOC_OPTIONS = { require: REQUIRED_JSDOC, checkConstructors: true, exemptEmptyConstructors: false };

export default [
    { ignores: ['.nyc_output/', 'coverage/', 'report/', 'cypress/{attempts,downloads,results}/'] },
    js.configs.recommended,
    sonarjs.configs.recommended,
    jsdoc.configs['flat/recommended-error'],
    { languageOptions: { globals: globals.node } },
    { files: ['app/src/**/*.js'], languageOptions: { globals: globals.browser } },
    { files: ['cypress/{support,tests}/**/*.js'], ...cypress.configs.recommended },
    {
        plugins: {
            '@stylistic': stylistic,
            'import-x': importPlugin,
            'simple-import-sort': simpleImportSort,
            'unused-imports': unusedImports,
        },
        settings: {
            'import-x/resolver-next': [createTypeScriptImportResolver({ project: 'jsconfig.json' })],
            jsdoc: { preferredTypes: { Object: 'object' } },
        },
        rules: {
            '@stylistic/arrow-parens': 'error',
            '@stylistic/comma-dangle': ['error', 'always-multiline'],
            '@stylistic/eol-last': 'error',
            '@stylistic/indent': ['error', 4, { SwitchCase: 1 }],
            '@stylistic/no-multiple-empty-lines': ['error', { max: 1, maxBOF: 0, maxEOF: 0 }],
            '@stylistic/no-trailing-spaces': 'error',
            '@stylistic/quotes': ['error', 'single', { avoidEscape: true }],
            '@stylistic/semi': 'error',
            'dot-notation': 'error',
            eqeqeq: 'error',
            'no-var': 'error',
            'prefer-const': 'error',

            'import-x/no-cycle': 'error',
            'import-x/no-duplicates': 'error',
            'import-x/no-unresolved': 'error',
            'simple-import-sort/exports': 'error',
            'simple-import-sort/imports': 'error',
            'unused-imports/no-unused-imports': 'error',

            'jsdoc/no-undefined-types': ['error', { definedTypes: ['Cypress', 'JQuery'] }],
            // A comment block opens and closes on lines of its own.
            'jsdoc/multiline-blocks': ['error', { noSingleLineBlocks: true, singleLineTags: [] }],
            'jsdoc/require-description': 'error',
            'jsdoc/require-jsdoc': ['error', JSDOC_OPTIONS],
            'jsdoc/require-param': ['error', { checkDestructured: true, checkDestructuredRoots: true }],
            'jsdoc/require-param-description': 'error',
            'jsdoc/require-returns': 'error',
            'jsdoc/require-returns-description': 'error',
            'jsdoc/check-param-names': ['error', { checkDestructured: true }],
            'jsdoc/tag-lines': ['error', 'never', { startLines: 0 }],
        },
    },
    {
        // A spec reads as steps. Browser commands belong to page objects and components.
        files: ['cypress/tests/**/*.js'],
        rules: {
            // A rule's options replace the ones above, so what is required is said again.
            'jsdoc/require-jsdoc': ['error', { ...JSDOC_OPTIONS, contexts: [TEST_BLOCKS] }],
            'no-restricted-globals': ['error', { name: 'cy', message: 'Call a page object or component instead.' }],
        },
    },
];
