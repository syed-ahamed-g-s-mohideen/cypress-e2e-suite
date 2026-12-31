import { requireChoice, requireExpectations } from '@utils/options';

import selectors from './selectors';

/**
 * A sortable HTML table.
 */
class Table {
    /**
     * Binds the component to a table.
     * @param {string} root - Table selector.
     */
    constructor(root) {
        this.root = root;
    }

    /**
     * Sorts by a column.
     * @param {object} config - Sort settings.
     * @param {string} config.column - Header text.
     * @param {string} [config.direction] - 'ascending' (default) or 'descending'.
     * @example
     * table.configureSort({ column: 'Due', direction: 'descending' });
     */
    configureSort({ column, direction = 'ascending' }) {
        requireChoice('direction', direction, Object.keys(selectors.sorted));
        const wanted = selectors.sorted[direction];

        // Two clicks reach either direction.
        this.#clickUntilSorted(column, wanted, 2);
        this.#getHeader(column).should('have.class', wanted);
    }

    /**
     * Verifies the table.
     * @param {object} expected - Checks; omitted keys are skipped.
     * @param {number} [expected.rowCount] - Body rows.
     * @param {Object<string, string[]>} [expected.columns] - Cells by header.
     * @param {string[][]} [expected.rows] - Leading cells of required rows.
     * @param {string[]} [expected.listed] - Cell texts required.
     * @param {string[]} [expected.absent] - Cell texts forbidden.
     * @example
     * table.checkTable({ columns: { Due: ['$50.00', '$100.00'] }, rows: [['Smith', 'John']] });
     */
    checkTable(expected) {
        requireExpectations(expected, ['rowCount', 'columns', 'rows', 'listed', 'absent']);
        const { rowCount, columns = {}, rows = [], listed = [], absent = [] } = expected;
        const body = `${this.root} ${selectors.rows}`;

        if (rowCount !== undefined) cy.get(body).should('have.length', rowCount);
        Object.entries(columns).forEach(([name, values]) => this.#checkColumn(name, values));
        rows.forEach((cells) => this.#checkRow(cells));
        listed.forEach((value) => cy.contains(body, value).should('be.visible'));
        absent.forEach((value) => cy.get(`${this.root} ${selectors.body}`).should('not.contain.text', value));
    }

    /**
     * Finds a column header.
     * @param {string} column - Header text.
     * @returns {Cypress.Chainable<JQuery<HTMLElement>>} Header cell.
     */
    #getHeader(column) {
        return cy.contains(`${this.root} ${selectors.headers}`, column);
    }

    /**
     * Clicks a header until sorted.
     * @param {string} column - Header text.
     * @param {string} wanted - Class of the direction.
     * @param {number} clicksLeft - Click budget.
     */
    #clickUntilSorted(column, wanted, clicksLeft) {
        this.#getHeader(column).then(($header) => {
            if ($header.hasClass(wanted) || clicksLeft === 0) return;
            this.#getHeader(column).click();
            this.#clickUntilSorted(column, wanted, clicksLeft - 1);
        });
    }

    /**
     * Verifies a row by its leading cells.
     * @param {string[]} cells - Cell texts.
     */
    #checkRow(cells) {
        cy.get(`${this.root} ${selectors.rows}`).should(($rows) => {
            const shown = [...$rows].map((row) => [...row.querySelectorAll(selectors.cells)]
                .slice(0, cells.length)
                .map((cell) => cell.innerText.trim()));
            expect(shown).to.deep.include(cells);
        });
    }

    /**
     * Verifies a column.
     * @param {string} column - Header text.
     * @param {string[]} values - Texts, top to bottom.
     */
    #checkColumn(column, values) {
        cy.get(this.root).should(($table) => {
            const headers = [...$table.find(selectors.headers)].map((header) => header.innerText.trim());
            const index = headers.indexOf(column);
            expect(index, `position of the "${column}" column`).to.be.at.least(0);
            const shown = [...$table.find(selectors.rows)].map((row) => row.cells[index].innerText.trim());
            expect(shown).to.deep.equal(values);
        });
    }
}

export default Table;
