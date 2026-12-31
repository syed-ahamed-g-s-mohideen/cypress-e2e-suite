import { requireChoice, requireExpectations } from '@utils/options';

import selectors from './selectors';

/**
 * A plain HTML table. Each page creates its own with the selector of the table it shows.
 */
class Table {
    /**
     * Points the component at one table.
     * @param {string} root - Selector of the table element.
     */
    constructor(root) {
        this.root = root;
    }

    /**
     * Sorts the table by one column, clicking its header as often as the direction needs, and waits for the header
     * to show it.
     * @param {object} config - What to sort.
     * @param {string} config.column - Header text.
     * @param {string} [config.direction] - 'ascending' (default) or 'descending'.
     * @example
     * table.configureSort({ column: 'Due', direction: 'descending' });
     */
    configureSort({ column, direction = 'ascending' }) {
        requireChoice('direction', direction, Object.keys(selectors.sorted));
        const wanted = selectors.sorted[direction];

        // A header goes unsorted, ascending, descending, ascending: two clicks reach either direction.
        this.#clickUntilSorted(column, wanted, 2);
        this.#getHeader(column).should('have.class', wanted);
    }

    /**
     * Verifies what the table holds.
     * @param {object} expected - What the table must show. A value left out is not checked.
     * @param {number} [expected.rowCount] - Number of rows under the headers.
     * @param {Object<string, string[]>} [expected.columns] - By header text: the cells of the column, top to bottom.
     * @param {string[][]} [expected.rows] - Rows that must be there, each as the text of its first cells, left to
     * right.
     * @param {string[]} [expected.listed] - Cell texts that must be in a row.
     * @param {string[]} [expected.absent] - Texts that no row may hold.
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
     * Returns the header of a column.
     * @param {string} column - Header text.
     * @returns {Cypress.Chainable<JQuery<HTMLElement>>} The header cell.
     */
    #getHeader(column) {
        return cy.contains(`${this.root} ${selectors.headers}`, column);
    }

    /**
     * Clicks a header until it shows a direction, or no click is left.
     * @param {string} column - Header text.
     * @param {string} wanted - Class the header carries when sorted that way.
     * @param {number} clicksLeft - Clicks still allowed.
     */
    #clickUntilSorted(column, wanted, clicksLeft) {
        this.#getHeader(column).then(($header) => {
            if ($header.hasClass(wanted) || clicksLeft === 0) return;
            this.#getHeader(column).click();
            this.#clickUntilSorted(column, wanted, clicksLeft - 1);
        });
    }

    /**
     * Verifies that one row starts with the given cells.
     * @param {string[]} cells - Expected text of the first cells, left to right.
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
     * Verifies one column from top to bottom.
     * @param {string} column - Header text.
     * @param {string[]} values - Expected cell texts in order.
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
