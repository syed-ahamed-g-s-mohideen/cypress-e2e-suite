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
 * The task list of the app in this repository.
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
     * @param {object} [options] - How to open it.
     * @param {string} [options.savedData] - Text to put in the app's storage before it loads.
     */
    open({ savedData } = {}) {
        cy.visit(SITES.tasks, {
            /**
             * Fills the app's storage before the app reads it.
             * @param {Window} window - The window about to load.
             */
            onBeforeLoad: (window) => {
                if (savedData !== undefined) window.localStorage.setItem(STORAGE_KEY, savedData);
            },
        });
        cy.get(selectors.count).should('not.be.empty');
    }

    /**
     * Fills the form of a new task and sends it. What the list makes of it is left to the caller, so a title the app
     * refuses can be sent too.
     * @param {object} config - What to fill. A value left out is left alone.
     * @param {string} [config.title] - Task title. An empty one empties the box.
     * @param {string} [config.priority] - 'Low', 'Normal' or 'High'.
     * @param {string} [config.submitWith] - 'button' (default), 'enter' from the title box, or 'none'.
     * @example
     * tasksPage.configureNewTask({ title: '', submitWith: 'enter' });
     */
    configureNewTask(config) {
        requireKeys(config, ['title', 'priority', 'submitWith']);
        const { title, priority, submitWith = 'button' } = config;
        requireChoice('submitWith', submitWith, SUBMIT_WITH);

        if (title !== undefined) this.#configureTitle(title);
        if (priority !== undefined) this.#configurePriority(priority);
        if (submitWith === 'button') cy.get(selectors.addButton).click();
        if (submitWith === 'enter') cy.get(selectors.title).type('{enter}');
    }

    /**
     * Works the list: picks a filter, adds tasks, ticks and unticks tasks, then deletes tasks, in that order. Each
     * step waits for the list to show it.
     * @param {object} config - What to do. A value left out is left alone.
     * @param {string} [config.filter] - 'all', 'open' or 'done'.
     * @param {Array<{title: string, priority?: string, submitWith?: string}>} [config.add] - Tasks the app is meant
     * to accept. The priority is 'Normal' and submitWith 'button' when left out. 'enter' sends from the title box.
     * @param {Object<string, boolean>} [config.done] - By title: true ticks the task, false unticks it.
     * @param {string[]} [config.remove] - Titles of the tasks to delete.
     * @param {string} [config.using] - 'mouse' (default) or 'keyboard', for ticking and deleting.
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
     * Verifies what the form of a new task holds and says.
     * @param {object} expected - What the form must show. A value left out is not checked.
     * @param {string} [expected.title] - Content of the title box.
     * @param {string} [expected.priority] - Picked priority.
     * @param {string} [expected.error] - Message under the form. An empty one means no message.
     * @param {boolean} [expected.isTitleFocused] - Whether the title box has the keyboard focus.
     * @example
     * tasksPage.checkNewTask({ error: 'Enter a task.' });
     */
    checkNewTask(expected) {
        requireExpectations(expected, ['title', 'priority', 'error', 'isTitleFocused']);
        const { title, priority, error, isTitleFocused } = expected;

        if (title !== undefined) cy.get(selectors.title).should('have.value', title);
        if (priority !== undefined) cy.get(selectors.priority).should('have.value', priority);
        if (error !== undefined) cy.get(selectors.error).should('have.text', error);
        if (isTitleFocused !== undefined) {
            cy.get(selectors.title).should(isTitleFocused ? 'be.focused' : 'not.be.focused');
        }
    }

    /**
     * Verifies what the list shows.
     * @param {object} expected - What the list must show. A value left out is not checked.
     * @param {string[]} [expected.titles] - Every listed task, in order, with no other task or text. Empty for none.
     * @param {Array<{title: string, priority?: string, isDone?: boolean}>} [expected.tasks] - Single tasks to verify.
     * @param {number} [expected.openCount] - Open tasks, as the count under the list says.
     * @param {number} [expected.totalCount] - All tasks, as the count under the list says.
     * @param {string} [expected.filter] - The filter in use.
     * @param {string} [expected.focusedTask] - Title of the task whose checkbox has the keyboard focus.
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
     * @returns {Cypress.Chainable<JQuery<HTMLElement>>} The Cypress chainable object for the row.
     */
    #getRow(title) {
        return cy.contains(selectors.row, title);
    }

    /**
     * Puts a title in the title box.
     * @param {string} title - The title. An empty one empties the box.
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
     * Adds a task the app is meant to accept, and verifies that the form is ready for the next one.
     * @param {object} task - The task.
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
     * Ticks or unticks one task. A task that is already as wanted is left alone.
     * @param {string} title - Task title.
     * @param {boolean} isDone - Whether it must end up ticked.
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
     * Deletes one task and waits for its row to go.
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
     * Verifies the tasks listed, in order, and that no other task or extra text is listed.
     * @param {string[]} titles - Expected titles.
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
     * Verifies one task's priority, tick and delete button.
     * @param {object} task - The task.
     * @param {string} task.title - Task title.
     * @param {string} [task.priority] - Priority the row must show.
     * @param {boolean} [task.isDone] - Whether it must be ticked.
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
     * Verifies the count under the list.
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
