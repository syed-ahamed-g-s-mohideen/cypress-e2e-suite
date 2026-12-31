import toaster from '@components/toaster/toaster';
import { attachComponent } from '@utils/attachComponent';
import { toAmount } from '@utils/data';
import { requireExpectations, requireKeys } from '@utils/options';

import selectors from './selectors';

/**
 * The shopping cart. The suite never goes past it to the payment steps.
 */
class CartPage {
    /**
     * Takes on the toaster check.
     */
    constructor() {
        attachComponent(this, toaster);
    }

    /**
     * Opens the cart from the page header.
     */
    open() {
        cy.get(selectors.link).click();
        cy.get(selectors.cart).should('be.visible');
    }

    /**
     * Changes quantities and removes products. Each step waits for the cart to show it.
     * @param {object} config - What to do. A value left out is left alone.
     * @param {Object<string, number>} [config.quantities] - By product name: how many pieces.
     * @param {string[]} [config.remove] - Names of the products to take out.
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
     * Verifies what the cart holds.
     * @param {object} expected - What the cart must show. A value left out is not checked.
     * @param {Array<{name: string, quantity: number, price: number}>} [expected.lines] - Every line of the cart, in
     * order, with the price of one piece. The total must be their sum.
     * @param {number} [expected.count] - Number of pieces shown on the cart link.
     * @param {boolean} [expected.isEmpty] - True when the cart must hold nothing, false when it must hold a line.
     * @example
     * cartPage.checkCart({ lines: [{ name: 'Claw Hammer', quantity: 2, price: 11.48 }], count: 2 });
     */
    checkCart(expected) {
        requireExpectations(expected, ['lines', 'count', 'isEmpty']);
        const { lines, count, isEmpty } = expected;

        if (count !== undefined) cy.get(selectors.count).should('have.text', String(count));
        if (lines !== undefined) this.#checkLines(lines);
        if (isEmpty !== undefined) this.#checkEmpty(isEmpty);
    }

    /**
     * Returns the quantity box of a line. Ask again after a change, since the cart is drawn anew.
     * @param {string} name - Product name.
     * @returns {Cypress.Chainable<JQuery<HTMLElement>>} The box.
     */
    #getQuantityBox(name) {
        return cy.contains(selectors.lines, name).find(selectors.quantity);
    }

    /**
     * Verifies whether the cart holds anything.
     * @param {boolean} isEmpty - True when it must say that it is empty, false when it must list a line.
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
     * Types a quantity into one line and leaves the box, which saves it.
     * @param {string} name - Product name.
     * @param {number} quantity - How many pieces.
     */
    #configureQuantity(name, quantity) {
        this.#getQuantityBox(name).clear();
        this.#getQuantityBox(name).type(String(quantity));
        this.#getQuantityBox(name).blur();
        this.verifyMessage('Product quantity updated.');
        this.#getQuantityBox(name).should('have.value', String(quantity));
    }

    /**
     * Verifies every line and that the total is their sum.
     * @param {Array<{name: string, quantity: number, price: number}>} lines - The expected lines, in order.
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
