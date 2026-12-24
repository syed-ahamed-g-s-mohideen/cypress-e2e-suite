import { toAmount } from '@utils/data';

import selectors from './selectors';

/**
 * The shopping cart. The suite never goes past it to the payment steps.
 */
class CartPage {
    /**
     * Opens the cart from the page header.
     */
    open() {
        cy.get(selectors.link).click();
    }

    /**
     * Removes a product from the cart.
     * @param {string} name - Product name.
     */
    remove(name) {
        cy.contains(`${selectors.cart} tbody tr`, name).find(selectors.remove).click();
    }

    /**
     * Verifies the number of pieces shown on the cart link.
     * @param {number} count - Expected number.
     */
    verifyCount(count) {
        cy.get(selectors.count).should('have.text', String(count));
    }

    /**
     * Verifies one product's line and that the total equals it.
     * @param {string} name - Product name.
     * @param {object} line - The expected line.
     * @param {number} line.quantity - Pieces in the cart.
     * @param {number} line.price - Price of one piece.
     */
    verifyOnlyLine(name, { quantity, price }) {
        const expected = Number((quantity * price).toFixed(2));
        cy.get(selectors.title).should('have.length', 1).and('contain.text', name);
        cy.get(selectors.quantity).should('have.value', String(quantity));
        [selectors.linePrice, selectors.total].forEach((selector) => {
            cy.get(selector).should(($amount) => expect(toAmount($amount.text())).to.equal(expected));
        });
    }

    /**
     * Verifies that the cart holds nothing.
     */
    verifyEmpty() {
        cy.get(selectors.cart).should('contain.text', 'The cart is empty. Nothing to display.');
        cy.get(selectors.title).should('not.exist');
    }
}

export default new CartPage();
