import { SITES } from '@common/sites';
import { TIMEOUTS } from '@common/timeouts';
import accessibility from '@components/accessibility/accessibility';
import Table from '@components/table/table';
import { attachComponent } from '@utils/attachComponent';

import selectors from './selectors';

const COLUMNS = ['firstName', 'lastName', 'age', 'userEmail', 'salary', 'department'];

/**
 * A list of records that can be added, edited, deleted and searched. The site keeps them in the page
 * only, so each test starts from the same list.
 */
class RecordsPage {
    constructor() {
        this.table = new Table(selectors.table);
        attachComponent(this, accessibility);
    }

    /**
     * Opens the list and waits until it can be used.
     */
    open() {
        cy.visit(`${SITES.records}/webtables`);
        cy.get(selectors.add, { timeout: TIMEOUTS.pageReady }).should('be.visible');
    }

    /**
     * Opens the form of a new record.
     */
    openForm() {
        cy.get(selectors.add).click();
        cy.get(selectors.form.modal).should('be.visible');
    }

    /**
     * Fills the open form, replacing what the fields hold.
     * @param {object} values - Field id to value.
     */
    fillForm(values) {
        Object.entries(values).forEach(([name, value]) => {
            cy.get(selectors.form.field(name)).clear();
            cy.get(selectors.form.field(name)).type(value);
        });
    }

    /**
     * Submits the open form.
     */
    submitForm() {
        cy.get(selectors.form.submit).click();
    }

    /**
     * Adds a record and waits for the form to close.
     * @param {object} record - Every field of the record.
     */
    add(record) {
        this.openForm();
        this.fillForm(record);
        this.submitForm();
        cy.get(selectors.form.modal).should('not.exist');
    }

    /**
     * Changes some fields of a record and waits for the form to close.
     * @param {string} email - Email that finds the record.
     * @param {object} changes - Field id to new value.
     */
    edit(email, changes) {
        this.table.getRow(email).find(selectors.edit).click();
        this.fillForm(changes);
        this.submitForm();
        cy.get(selectors.form.modal).should('not.exist');
    }

    /**
     * Deletes a record.
     * @param {string} email - Email that finds the record.
     */
    delete(email) {
        this.table.getRow(email).find(selectors.delete).click();
    }

    /**
     * Filters the list.
     * @param {string} text - The search text.
     */
    search(text) {
        cy.get(selectors.search).clear();
        cy.get(selectors.search).type(text);
    }

    /**
     * Verifies every cell of a record.
     * @param {object} record - The expected record.
     */
    verifyRecord(record) {
        this.table.verifyRow(record.userEmail, COLUMNS.map((name) => record[name]));
    }

    /**
     * Verifies that a record is listed.
     * @param {string} email - Its email.
     */
    verifyListed(email) {
        this.table.getRow(email).should('be.visible');
    }

    /**
     * Verifies that a record is not listed.
     * @param {string} value - A cell only it has, such as its email.
     */
    verifyNotListed(value) {
        this.table.verifyNoRow(value);
    }

    /**
     * Verifies that the form stayed open and which fields it refuses.
     * @param {string[]} names - Field ids, in the order of the form.
     */
    verifyRefusedFields(names) {
        cy.get(selectors.form.modal).should('be.visible');
        cy.get(selectors.form.invalidFields).should(($fields) => {
            expect([...$fields].map((field) => field.id)).to.deep.equal(names);
        });
    }
}

export default new RecordsPage();
