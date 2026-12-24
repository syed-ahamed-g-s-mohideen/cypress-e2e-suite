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
     * Returns the one row that holds a value.
     * @param {string} value - Text of any cell in the row.
     * @returns {Cypress.Chainable<JQuery<HTMLElement>>} The Cypress chainable object for the row.
     */
    getRow(value) {
        return cy.contains(`${this.root} tbody tr`, value);
    }

    /**
     * Clicks a column header, which sorts the table by it.
     * @param {string} column - Header text.
     */
    sortBy(column) {
        cy.contains(`${this.root} thead th`, column).click();
    }

    /**
     * Verifies the cells of the row that holds a value.
     * @param {string} value - Text that finds the row.
     * @param {string[]} cells - Expected text of its first cells, left to right.
     */
    verifyRow(value, cells) {
        this.getRow(value).find('td').should(($cells) => {
            const shown = [...$cells].slice(0, cells.length).map((cell) => cell.innerText.trim());
            expect(shown).to.deep.equal(cells);
        });
    }

    /**
     * Verifies that no row holds a value.
     * @param {string} value - The text that must be gone.
     */
    verifyNoRow(value) {
        cy.get(`${this.root} tbody`).should('not.contain.text', value);
    }

    /**
     * Verifies one column from top to bottom.
     * @param {string} column - Header text.
     * @param {string[]} values - Expected cell texts in order.
     */
    verifyColumn(column, values) {
        cy.get(this.root).should(($table) => {
            const headers = [...$table.find('thead th')].map((header) => header.innerText.trim());
            const index = headers.indexOf(column);
            expect(index, `position of the "${column}" column`).to.be.at.least(0);
            const shown = [...$table.find('tbody tr')].map((row) => row.cells[index].innerText.trim());
            expect(shown).to.deep.equal(values);
        });
    }
}

export default Table;
