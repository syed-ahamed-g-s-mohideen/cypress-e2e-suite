import toaster from '@components/toaster/toaster';
import { attachComponent } from '@utils/attachComponent';
import { toAmount } from '@utils/data';
import { applyOptions, requireExpectations, requireKeys } from '@utils/options';

import selectors from './selectors';

/**
 * The cart, up to but not including payment.
 */
class CartPage {
    /**
     * Adds the toaster check.
     */
    constructor() {
        attachComponent(this, toaster);
    }

    /**
     * Opens the cart from the header.
     */
    open() {
        cy.get(selectors.link).click();
        cy.get(selectors.cart).should('be.visible');
    }

    /**
     * Changes quantities and removes products.
     * @param {object} config - Changes; omitted keys are skipped.
     * @param {Object<string, number>} [config.quantities] - Pieces by product name.
     * @param {string[]} [config.remove] - Product names.
     * @example
     * cartPage.configureCart({ quantities: { 'Claw Hammer': 5 } });
     */
    configureCart(config) {
        requireKeys(config, ['quantities', 'remove']);
        const { quantities = {}, remove = [] } = config;

        Object.entries(quantities).forEach(([name, quantity]) => this.#configureQuantity(name, quantity));
        remove.forEach((name) => {
            cy.contains(selectors.lines, name).find(selectors.remove).click();
            cy.contains(selectors.lines, name).should('not.exist');
        });
    }

    /**
     * Verifies the cart.
     * @param {object} expected - Checks; omitted keys are skipped.
     * @param {Array<{name: string, quantity: number, price: number}>} [expected.lines] - All lines with unit prices;
     *     the total must match.
     * @param {number} [expected.count] - Pieces on the cart link.
     * @param {boolean} [expected.isEmpty] - Whether it is empty.
     * @example
     * cartPage.checkCart({ lines: [{ name: 'Claw Hammer', quantity: 2, price: 11.48 }], count: 2 });
     */
    checkCart(expected) {
        requireExpectations(expected, ['lines', 'count', 'isEmpty']);

        applyOptions(this, expected, { count: this.#checkPieces, lines: this.#checkLines, isEmpty: this.#checkEmpty });
    }

    /**
     * Verifies the count on the cart link.
     * @param {number} count - Pieces.
     */
    #checkPieces(count) {
        cy.get(selectors.count).should('have.text', String(count));
    }

    /**
     * Finds a line's quantity box.
     * @param {string} name - Product name.
     * @returns {Cypress.Chainable<JQuery<HTMLElement>>} Fresh box.
     */
    #getQuantityBox(name) {
        return cy.contains(selectors.lines, name).find(selectors.quantity);
    }

    /**
     * Verifies whether the cart is empty.
     * @param {boolean} isEmpty - Expected state.
     */
    #checkEmpty(isEmpty) {
        if (isEmpty) {
            cy.get(selectors.cart).should('contain.text', 'The cart is empty. Nothing to display.');
            cy.get(selectors.title).should('not.exist');
            return;
        }
        cy.get(selectors.title).should('have.length.at.least', 1);
    }

    /**
     * Saves a line's quantity.
     * @param {string} name - Product name.
     * @param {number} quantity - Pieces.
     */
    #configureQuantity(name, quantity) {
        this.#getQuantityBox(name).clear();
        this.#getQuantityBox(name).type(String(quantity));
        this.#getQuantityBox(name).blur();
        this.verifyMessage('Product quantity updated.');
        this.#getQuantityBox(name).should('have.value', String(quantity));
    }

    /**
     * Verifies the lines and total.
     * @param {Array<{name: string, quantity: number, price: number}>} lines - Expected lines.
     */
    #checkLines(lines) {
        let total = 0;

        cy.get(selectors.title).should('have.length', lines.length);
        lines.forEach(({ name, quantity, price }, index) => {
            const amount = Number((quantity * price).toFixed(2));
            total += amount;
            cy.get(selectors.title).eq(index).should('contain.text', name);
            cy.get(selectors.quantity).eq(index).should('have.value', String(quantity));
            cy.get(selectors.linePrice).eq(index).should(($price) => expect(toAmount($price.text())).to.equal(amount));
        });
        cy.get(selectors.total).should(($total) => expect(toAmount($total.text())).to.equal(Number(total.toFixed(2))));
    }
}

export default new CartPage();
