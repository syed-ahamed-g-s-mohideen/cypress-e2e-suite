import { SITES } from '@common/sites';
import accessibility from '@components/accessibility/accessibility';
import { attachComponent } from '@utils/attachComponent';
import { requireChoice, requireExpectations, requireKeys } from '@utils/options';

import selectors from './selectors';

const STORAGE_KEY = 'tasks';
const FILTERS = ['all', 'open', 'done'];
const PRIORITIES = ['Low', 'Normal', 'High'];
const SUBMIT_WITH = ['button', 'enter', 'none'];
const INPUTS = ['mouse', 'keyboard'];

/**
 * The task list app.
 */
class TasksPage {
    /**
     * Takes on the accessibility check.
     */
    constructor() {
        attachComponent(this, accessibility);
    }

    /**
     * Opens the task list.
     * @param {object} [options] - Settings.
     * @param {string} [options.savedData] - Storage text to preload.
     */
    open({ savedData } = {}) {
        cy.visit(SITES.tasks, {
            /**
             * Preloads storage.
             * @param {Window} window - Page window.
             */
            onBeforeLoad: (window) => {
                if (savedData !== undefined) window.localStorage.setItem(STORAGE_KEY, savedData);
            },
        });
        cy.get(selectors.count).should('not.be.empty');
    }

    /**
     * Fills and sends the new task form without judging the result.
     * @param {object} config - Values; omitted keys are skipped.
     * @param {string} [config.title] - Empty clears.
     * @param {string} [config.priority] - 'Low', 'Normal' or 'High'.
     * @param {string} [config.submitWith] - 'button' (default), 'enter' or 'none'.
     * @example
     * tasksPage.configureNewTask({ title: '', submitWith: 'enter' });
     */
    configureNewTask(config) {
        requireKeys(config, ['title', 'priority', 'submitWith']);
        const { title, priority, submitWith = 'button' } = config;
        requireChoice('submitWith', submitWith, SUBMIT_WITH);

        if (title !== undefined) this.#configureTitle(title);
        if (priority !== undefined) this.#configurePriority(priority);
        switch (submitWith) {
            case 'button':
                cy.get(selectors.addButton).click();
                break;
            case 'enter':
                cy.get(selectors.title).type('{enter}');
                break;
        }
    }

    /**
     * Filters, adds, ticks and deletes, in that order.
     * @param {object} config - Actions; omitted keys are skipped.
     * @param {string} [config.filter] - 'all', 'open' or 'done'.
     * @param {Array<{title: string, priority?: string, submitWith?: string}>} [config.add] - Valid tasks to add.
     * @param {Object<string, boolean>} [config.done] - Ticked state by title.
     * @param {string[]} [config.remove] - Titles to delete.
     * @param {string} [config.using] - 'mouse' (default) or 'keyboard'.
     * @example
     * tasksPage.configureTaskList({ add: [{ title: 'Buy milk' }], done: { 'Buy milk': true }, using: 'keyboard' });
     */
    configureTaskList(config) {
        requireKeys(config, ['filter', 'add', 'done', 'remove', 'using']);
        const { filter, add = [], done = {}, remove = [], using = 'mouse' } = config;
        requireChoice('using', using, INPUTS);

        if (filter !== undefined) this.#configureFilter(filter);
        add.forEach((task) => this.#configureAdded(task));
        Object.entries(done).forEach(([title, isDone]) => this.#configureDone(title, isDone, using));
        remove.forEach((title) => this.#configureRemoved(title, using));
    }

    /**
     * Verifies the new task form.
     * @param {object} expected - Checks; omitted keys are skipped.
     * @param {string} [expected.title] - Title box value.
     * @param {string} [expected.priority] - Picked priority.
     * @param {string} [expected.error] - Error text, empty for none.
     * @param {boolean} [expected.isTitleFocused] - Keyboard focus on the title.
     * @example
     * tasksPage.checkNewTask({ error: 'Enter a task.' });
     */
    checkNewTask(expected) {
        requireExpectations(expected, ['title', 'priority', 'error', 'isTitleFocused']);
        const { title, priority, error, isTitleFocused } = expected;

        [
            [selectors.title, 'have.value', title],
            [selectors.priority, 'have.value', priority],
            [selectors.error, 'have.text', error],
        ]
            .filter(([, , value]) => value !== undefined)
            .forEach(([selector, chainer, value]) => cy.get(selector).should(chainer, value));
        if (isTitleFocused !== undefined) {
            cy.get(selectors.title).should(isTitleFocused ? 'be.focused' : 'not.be.focused');
        }
    }

    /**
     * Verifies the list.
     * @param {object} expected - Checks; omitted keys are skipped.
     * @param {string[]} [expected.titles] - All titles, in order.
     * @param {Array<{title: string, priority?: string, isDone?: boolean}>} [expected.tasks] - Tasks to verify.
     * @param {number} [expected.openCount] - Open count shown.
     * @param {number} [expected.totalCount] - Total shown.
     * @param {string} [expected.filter] - Active filter.
     * @param {string} [expected.focusedTask] - Task with focused checkbox.
     * @example
     * tasksPage.checkTaskList({ titles: ['Buy milk'], openCount: 1, totalCount: 2 });
     */
    checkTaskList(expected) {
        requireExpectations(expected, ['titles', 'tasks', 'openCount', 'totalCount', 'filter', 'focusedTask']);
        const { titles, tasks = [], openCount, totalCount, filter, focusedTask } = expected;

        if (filter !== undefined) cy.get(selectors.filterButton(filter)).should('have.attr', 'aria-pressed', 'true');
        if (titles !== undefined) this.#checkTitles(titles);
        tasks.forEach((task) => this.#checkTask(task));
        this.#checkCount(openCount, totalCount);
        if (focusedTask !== undefined) this.#getRow(focusedTask).find(selectors.rowCheckbox).should('be.focused');
    }

    /**
     * Returns the row of a task.
     * @param {string} title - Task title.
     * @returns {Cypress.Chainable<JQuery<HTMLElement>>} Row.
     */
    #getRow(title) {
        return cy.contains(selectors.row, title);
    }

    /**
     * Sets the title box.
     * @param {string} title - Empty clears.
     */
    #configureTitle(title) {
        cy.get(selectors.title).clear();
        if (title !== '') cy.get(selectors.title).type(title, { parseSpecialCharSequences: false });
        cy.get(selectors.title).should('have.value', title);
    }

    /**
     * Picks a priority.
     * @param {string} priority - 'Low', 'Normal' or 'High'.
     */
    #configurePriority(priority) {
        requireChoice('priority', priority, PRIORITIES);
        cy.get(selectors.priority).select(priority);
        cy.get(selectors.priority).should('have.value', priority);
    }

    /**
     * Picks a filter.
     * @param {string} filter - 'all', 'open' or 'done'.
     */
    #configureFilter(filter) {
        requireChoice('filter', filter, FILTERS);
        cy.get(selectors.filterButton(filter)).click();
        cy.get(selectors.filterButton(filter)).should('have.attr', 'aria-pressed', 'true');
    }

    /**
     * Adds a valid task.
     * @param {object} task - New task.
     * @param {string} task.title - Task title.
     * @param {string} [task.priority] - 'Low', 'Normal' (default) or 'High'.
     * @param {string} [task.submitWith] - 'button' (default) or 'enter'.
     */
    #configureAdded(task) {
        requireKeys(task, ['title', 'priority', 'submitWith']);
        const { title, priority = 'Normal', submitWith = 'button' } = task;
        requireChoice('submitWith', submitWith, ['button', 'enter']);

        this.configureNewTask({ title, priority, submitWith });
        this.checkNewTask({ title: '', priority: 'Normal', error: '' });
    }

    /**
     * Ticks or unticks a task.
     * @param {string} title - Task title.
     * @param {boolean} isDone - Target state.
     * @param {string} using - 'mouse' or 'keyboard'.
     */
    #configureDone(title, isDone, using) {
        this.#getRow(title).find(selectors.rowCheckbox).then(($checkbox) => {
            if ($checkbox.prop('checked') === isDone) return;
            if (using === 'keyboard') {
                cy.wrap($checkbox).focus();
                cy.wrap($checkbox).type(' ');
            } else {
                cy.wrap($checkbox).click();
            }
        });
        cy.get(selectors.pressedFilter).invoke('attr', 'data-filter').then((filter) => {
            const isFilteredOut = (filter === 'open' && isDone) || (filter === 'done' && !isDone);
            if (isFilteredOut) cy.contains(selectors.row, title).should('not.exist');
            else this.#checkTask({ title, isDone });
        });
    }

    /**
     * Deletes a task.
     * @param {string} title - Task title.
     * @param {string} using - 'mouse' or 'keyboard'.
     */
    #configureRemoved(title, using) {
        if (using === 'keyboard') {
            this.#getRow(title).find(selectors.rowDelete).focus();
            this.#getRow(title).find(selectors.rowDelete).type('{enter}');
        } else {
            this.#getRow(title).find(selectors.rowDelete).click();
        }
        cy.contains(selectors.row, title).should('not.exist');
    }

    /**
     * Verifies exactly these titles.
     * @param {string[]} titles - In order.
     */
    #checkTitles(titles) {
        cy.get(selectors.row).should('have.length', titles.length);
        titles.forEach((title, index) => {
            cy.get(selectors.row).eq(index).should(($row) => {
                const priority = $row.find(selectors.rowPriority).text();
                const action = $row.find(selectors.rowDelete).text();
                expect($row.text().trim()).to.equal(`${title}${priority}${action}`);
            });
        });
    }

    /**
     * Verifies a task's row.
     * @param {object} task - Expected task.
     * @param {string} task.title - Task title.
     * @param {string} [task.priority] - Shown priority.
     * @param {boolean} [task.isDone] - Ticked state.
     */
    #checkTask(task) {
        requireKeys(task, ['title', 'priority', 'isDone']);
        const { title, priority, isDone } = task;

        this.#getRow(title).find(selectors.rowDelete).should('have.attr', 'aria-label', `Delete ${title}`);
        if (priority !== undefined) this.#getRow(title).find(selectors.rowPriority).should('have.text', priority);
        if (isDone !== undefined) {
            this.#getRow(title).find(selectors.rowCheckbox).should(isDone ? 'be.checked' : 'not.be.checked');
        }
    }

    /**
     * Verifies the task count.
     * @param {number} [open] - Open tasks.
     * @param {number} [total] - All tasks.
     */
    #checkCount(open, total) {
        if (open === undefined && total === undefined) return;
        if (open === undefined || total === undefined) throw new Error('Give openCount and totalCount together.');
        cy.get(selectors.count).should('have.text', `${open} of ${total} open`);
    }
}

export default new TasksPage();
