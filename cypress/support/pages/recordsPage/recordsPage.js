import { SITES } from '@common/sites';
import { TIMEOUTS } from '@common/timeouts';
import accessibility from '@components/accessibility/accessibility';
import Table from '@components/table/table';
import { attachComponent } from '@utils/attachComponent';
import { requireChoice, requireExpectations, requireKeys } from '@utils/options';

import selectors from './selectors';

// Form keys to field ids, in form order.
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
 * Records table; the site resets it on reload.
 */
class RecordsPage {
    /**
     * Adds the table and accessibility check.
     */
    constructor() {
        this.table = new Table(selectors.table);
        attachComponent(this, accessibility);
    }

    /**
     * Opens the list.
     */
    open() {
        cy.visit(`${SITES.records}/webtables`);
        cy.get(selectors.add, { timeout: TIMEOUTS.pageReady }).should('be.visible');
    }

    /**
     * Opens, fills and closes the record form.
     * @param {object} config - Actions; omitted keys are skipped.
     * @param {string} [config.openFor] - 'new' or a record's email; else the open form.
     * @param {string} [config.firstName] - Empty clears the field.
     * @param {string} [config.lastName] - Last name.
     * @param {string} [config.email] - Email.
     * @param {string} [config.age] - Age.
     * @param {string} [config.salary] - Salary.
     * @param {string} [config.department] - Department.
     * @param {string} [config.proceed] - 'submit', 'close', 'escape' or 'none' (default).
     * @example
     * recordsPage.configureRecordForm({ salary: '6500', proceed: 'submit' });
     */
    configureRecordForm(config) {
        requireKeys(config, ['openFor', ...FIELDS, 'proceed']);
        const { openFor, proceed = 'none' } = config;
        requireChoice('proceed', proceed, PROCEED);

        if (openFor !== undefined) this.#openForm(openFor);
        FIELDS.filter((name) => config[name] !== undefined).forEach((name) => this.#configureField(name, config[name]));
        switch (proceed) {
            case 'submit':
                cy.get(selectors.form.submit).click();
                break;
            case 'close':
                cy.get(selectors.form.close).click();
                cy.get(selectors.form.modal).should('not.exist');
                break;
            case 'escape':
                cy.get('body').type('{esc}');
                cy.get(selectors.form.modal).should('not.exist');
                break;
        }
    }

    /**
     * Adds a valid record.
     * @param {object} record - All fields.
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
     * Edits and saves a record.
     * @param {string} email - Record's email.
     * @param {object} changes - Fields to change.
     */
    editRecord(email, changes) {
        this.configureRecordForm({ openFor: email, ...changes, proceed: 'submit' });
        cy.get(selectors.form.modal).should('not.exist');
    }

    /**
     * Searches and deletes records.
     * @param {object} config - Actions; omitted keys are skipped.
     * @param {string} [config.search] - Empty clears.
     * @param {string[]} [config.remove] - Emails to delete.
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
     * Verifies the listed records.
     * @param {object} expected - Checks; omitted keys are skipped.
     * @param {number} [expected.count] - Rows.
     * @param {string[]} [expected.listed] - Required cell texts.
     * @param {string[]} [expected.notListed] - Forbidden cell texts.
     * @param {object[]} [expected.records] - Full records, one row each.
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
     * Verifies the record form.
     * @param {object} expected - Checks; omitted keys are skipped.
     * @param {boolean} [expected.isOpen] - Visibility.
     * @param {object} [expected.values] - Field contents.
     * @param {string[]} [expected.refused] - All refused fields, in form order.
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
     * Finds a row by cell text.
     * @param {string} value - Cell text.
     * @returns {Cypress.Chainable<JQuery<HTMLElement>>} Row.
     */
    #getRow(value) {
        return cy.contains(selectors.rows, value);
    }

    /**
     * Opens the form.
     * @param {string} openFor - 'new' or an email.
     */
    #openForm(openFor) {
        if (openFor === 'new') cy.get(selectors.add).click();
        else this.#getRow(openFor).find(selectors.edit).click();
        cy.get(selectors.form.modal).should('be.visible');
    }

    /**
     * Replaces a field's text, allowing for its length limit.
     * @param {string} name - Field.
     * @param {string} value - Empty clears.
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
     * @param {string} text - Empty clears.
     */
    #configureSearch(text) {
        cy.get(selectors.search).clear();
        if (text !== '') cy.get(selectors.search).type(text);
        cy.get(selectors.search).should('have.value', text);
    }

    /**
     * Verifies a refused, still open form.
     * @param {string[]} names - Refused fields, in form order.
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
