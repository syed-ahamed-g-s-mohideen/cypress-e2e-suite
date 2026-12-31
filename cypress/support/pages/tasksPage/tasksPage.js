import { SITES } from '@common/sites';
import accessibility from '@components/accessibility/accessibility';
import { attachComponent } from '@utils/attachComponent';

import selectors from './selectors';

const STORAGE_KEY = 'tasks';

/**
 * The task list of the app in this repository.
 */
class TasksPage {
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
            onBeforeLoad: ({ localStorage }) => {
                if (savedData !== undefined) localStorage.setItem(STORAGE_KEY, savedData);
            },
        });
        cy.get(selectors.count).should('not.be.empty');
    }

    /**
     * Returns the row of a task.
     * @param {string} title - Task title.
     * @returns {Cypress.Chainable<JQuery<HTMLElement>>} The Cypress chainable object for the row.
     */
    getRow(title) {
        return cy.contains(selectors.row, title);
    }

    /**
     * Fills the form and presses Add.
     * @param {string} title - Task title. An empty one leaves the field empty.
     * @param {object} [options] - Other fields.
     * @param {string} [options.priority] - 'Low', 'Normal' or 'High'.
     */
    addTask(title, { priority = 'Normal' } = {}) {
        cy.get(selectors.title).clear();
        if (title) cy.get(selectors.title).type(title);
        cy.get(selectors.priority).select(priority);
        cy.get(selectors.addButton).click();
    }

    /**
     * Ticks or unticks a task.
     * @param {string} title - Task title.
     */
    toggleTask(title) {
        this.getRow(title).find(selectors.rowCheckbox).click();
    }

    /**
     * Ticks or unticks a task with the keyboard.
     * @param {string} title - Task title.
     */
    toggleTaskWithKeyboard(title) {
        this.getRow(title).find(selectors.rowCheckbox).focus().type(' ');
    }

    /**
     * Deletes a task.
     * @param {string} title - Task title.
     */
    deleteTask(title) {
        this.getRow(title).find(selectors.rowDelete).click();
    }

    /**
     * Shows only the tasks a filter lets through.
     * @param {string} filter - 'all', 'open' or 'done'.
     */
    filterBy(filter) {
        cy.get(selectors.filterButton(filter)).click();
        cy.get(selectors.filterButton(filter)).should('have.attr', 'aria-pressed', 'true');
    }

    /**
     * Verifies the tasks listed, in order, and that no other task or extra text is listed.
     * @param {string[]} titles - Expected titles.
     */
    verifyTasks(titles) {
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
     * Verifies that no task is listed.
     */
    verifyNoTasks() {
        cy.get(selectors.row).should('not.exist');
    }

    /**
     * Verifies the priority shown for a task.
     * @param {string} title - Task title.
     * @param {string} priority - Expected priority.
     */
    verifyPriority(title, priority) {
        this.getRow(title).find(selectors.rowPriority).should('have.text', priority);
    }

    /**
     * Verifies whether a task is ticked.
     * @param {string} title - Task title.
     * @param {boolean} isDone - Whether it must be ticked.
     */
    verifyDone(title, isDone) {
        this.getRow(title).find(selectors.rowCheckbox).should(isDone ? 'be.checked' : 'not.be.checked');
    }

    /**
     * Verifies that a task's checkbox has keyboard focus.
     * @param {string} title - Task title.
     */
    verifyCheckboxFocused(title) {
        this.getRow(title).find(selectors.rowCheckbox).should('be.focused');
    }

    /**
     * Verifies that the title of a new task has keyboard focus.
     */
    verifyTitleFocused() {
        cy.get(selectors.title).should('be.focused');
    }

    /**
     * Verifies the count under the list.
     * @param {number} open - Open tasks.
     * @param {number} total - All tasks.
     */
    verifyCount(open, total) {
        cy.get(selectors.count).should('have.text', `${open} of ${total} open`);
    }

    /**
     * Verifies the message shown under the form.
     * @param {string} message - Expected message.
     */
    verifyError(message) {
        cy.get(selectors.error).should('have.text', message);
    }
}

export default new TasksPage();
