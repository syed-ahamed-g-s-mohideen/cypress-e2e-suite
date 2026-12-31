import { SITES } from '@common/sites';
import { TIMEOUTS } from '@common/timeouts';
import accessibility from '@components/accessibility/accessibility';
import Table from '@components/table/table';
import { attachComponent } from '@utils/attachComponent';
import { requireChoice, requireExpectations, requireKeys } from '@utils/options';

import selectors from './selectors';

// The fields of a record, in the order of the form, and the id the site gives each.
const FIELD_IDS = {
    firstName: 'firstName',
    lastName: 'lastName',
    email: 'userEmail',
    age: 'age',
    salary: 'salary',
    department: 'department',
};
const FIELDS = Object.keys(FIELD_IDS);
const COLUMNS = ['firstName', 'lastName', 'age', 'email', 'salary', 'department'];
const PROCEED = ['submit', 'close', 'escape', 'none'];

/**
 * A list of records that can be added, edited, deleted and searched. The site keeps them in the page
 * only, so each test starts from the same list.
 */
class RecordsPage {
    /**
     * Takes on the table of records and the accessibility check.
     */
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
     * Opens the form when asked, replaces what the named fields hold, then saves or leaves it. A field takes no
     * more than its own limit of characters.
     * @param {object} config - What to fill. A field left out is left alone.
     * @param {string} [config.openFor] - 'new' to open the form of a new record, or the email of the record to edit.
     * The open form is used when left out.
     * @param {string} [config.firstName] - First name. An empty one empties the field.
     * @param {string} [config.lastName] - Last name.
     * @param {string} [config.email] - Email.
     * @param {string} [config.age] - Age.
     * @param {string} [config.salary] - Salary.
     * @param {string} [config.department] - Department.
     * @param {string} [config.proceed] - 'submit', 'close' with the cross, 'escape' with the key, or 'none' (default).
     * @example
     * recordsPage.configureRecordForm({ salary: '6500', proceed: 'submit' });
     */
    configureRecordForm(config) {
        requireKeys(config, ['openFor', ...FIELDS, 'proceed']);
        const { openFor, proceed = 'none' } = config;
        requireChoice('proceed', proceed, PROCEED);

        if (openFor !== undefined) this.#openForm(openFor);
        FIELDS.filter((name) => config[name] !== undefined).forEach((name) => this.#configureField(name, config[name]));
        if (proceed === 'submit') cy.get(selectors.form.submit).click();
        if (proceed === 'close') cy.get(selectors.form.close).click();
        if (proceed === 'escape') cy.get('body').type('{esc}');
        if (proceed === 'close' || proceed === 'escape') cy.get(selectors.form.modal).should('not.exist');
    }

    /**
     * Adds a record the form is meant to accept, and waits until it is listed.
     * @param {object} record - Every field of the record.
     * @param {string} record.firstName - First name.
     * @param {string} record.lastName - Last name.
     * @param {string} record.email - Email.
     * @param {string} record.age - Age.
     * @param {string} record.salary - Salary.
     * @param {string} record.department - Department.
     */
    addRecord(record) {
        this.configureRecordForm({ openFor: 'new', ...record, proceed: 'submit' });
        cy.get(selectors.form.modal).should('not.exist');
        this.checkRecordList({ listed: [record.email] });
    }

    /**
     * Changes some fields of a listed record and waits for the form to close.
     * @param {string} email - Email that finds the record.
     * @param {object} changes - Fields to change, named as in addRecord.
     */
    editRecord(email, changes) {
        this.configureRecordForm({ openFor: email, ...changes, proceed: 'submit' });
        cy.get(selectors.form.modal).should('not.exist');
    }

    /**
     * Works the list: searches it, then deletes records.
     * @param {object} config - What to do. A value left out is left alone.
     * @param {string} [config.search] - Text to search for. An empty one clears the search.
     * @param {string[]} [config.remove] - Emails of the records to delete.
     * @example
     * recordsPage.configureRecordList({ search: 'Insurance' });
     */
    configureRecordList(config) {
        requireKeys(config, ['search', 'remove']);
        const { search, remove = [] } = config;

        if (search !== undefined) this.#configureSearch(search);
        remove.forEach((email) => {
            this.#getRow(email).find(selectors.delete).click();
            this.checkRecordList({ notListed: [email] });
        });
    }

    /**
     * Verifies which records are listed, and what they hold.
     * @param {object} expected - What the list must show. A value left out is not checked.
     * @param {number} [expected.count] - Number of records listed.
     * @param {string[]} [expected.listed] - Cell texts that must be in the list, such as emails.
     * @param {string[]} [expected.notListed] - Cell texts that must not be in the list.
     * @param {object[]} [expected.records] - Records with every field, named as in addRecord, that must each fill
     * one row.
     * @example
     * recordsPage.checkRecordList({ count: 1, listed: ['alden@example.com'] });
     */
    checkRecordList(expected) {
        requireExpectations(expected, ['count', 'listed', 'notListed', 'records']);
        const { count, listed, notListed, records = [] } = expected;
        const rows = records.map((record) => {
            requireKeys(record, FIELDS);
            return COLUMNS.map((name) => record[name]);
        });

        this.table.checkTable({ rowCount: count, listed, absent: notListed, rows });
    }

    /**
     * Verifies the form of a record.
     * @param {object} expected - What the form must show. A value left out is not checked.
     * @param {boolean} [expected.isOpen] - Whether the form is on screen.
     * @param {object} [expected.values] - Content of fields, named as in addRecord.
     * @param {string[]} [expected.refused] - Every field the form refused after Submit, in the order of the form.
     * @example
     * recordsPage.checkRecordForm({ refused: ['email'] });
     */
    checkRecordForm(expected) {
        requireExpectations(expected, ['isOpen', 'values', 'refused']);
        const { isOpen, values = {}, refused } = expected;

        if (isOpen !== undefined) cy.get(selectors.form.modal).should(isOpen ? 'be.visible' : 'not.exist');
        requireKeys(values, FIELDS);
        Object.entries(values).forEach(([name, value]) => {
            cy.get(selectors.form.field(FIELD_IDS[name])).should('have.value', value);
        });
        if (refused !== undefined) this.#checkRefused(refused);
    }

    /**
     * Returns the row that holds a value.
     * @param {string} value - Text of any cell in the row.
     * @returns {Cypress.Chainable<JQuery<HTMLElement>>} The row.
     */
    #getRow(value) {
        return cy.contains(selectors.rows, value);
    }

    /**
     * Opens the form and waits for it.
     * @param {string} openFor - 'new', or the email of the record to edit.
     */
    #openForm(openFor) {
        if (openFor === 'new') cy.get(selectors.add).click();
        else this.#getRow(openFor).find(selectors.edit).click();
        cy.get(selectors.form.modal).should('be.visible');
    }

    /**
     * Replaces what one field holds, and verifies that it took what its length limit allows.
     * @param {string} name - Field name.
     * @param {string} value - What to type. An empty one empties the field.
     */
    #configureField(name, value) {
        const field = selectors.form.field(FIELD_IDS[name]);

        cy.get(field).clear();
        if (value !== '') cy.get(field).type(value);
        cy.get(field).should(($field) => {
            const { maxLength } = $field[0];
            expect($field.val()).to.equal(maxLength > 0 ? value.slice(0, maxLength) : value);
        });
    }

    /**
     * Searches the list.
     * @param {string} text - The search text. An empty one clears the search.
     */
    #configureSearch(text) {
        cy.get(selectors.search).clear();
        if (text !== '') cy.get(selectors.search).type(text);
        cy.get(selectors.search).should('have.value', text);
    }

    /**
     * Verifies that the form was checked, stayed open, and which fields it refuses.
     * @param {string[]} names - Field names, in the order of the form.
     */
    #checkRefused(names) {
        cy.get(selectors.form.modal).should('be.visible');
        cy.get(selectors.form.validated).should('exist');
        cy.get(selectors.form.invalidFields).should(($fields) => {
            expect([...$fields].map((field) => field.id)).to.deep.equal(names.map((name) => FIELD_IDS[name]));
        });
    }
}

export default new RecordsPage();
