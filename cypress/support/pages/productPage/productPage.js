import toaster from '@components/toaster/toaster';
import { attachComponent } from '@utils/attachComponent';
import { toAmount } from '@utils/data';

import selectors from './selectors';

/**
 * The details of one product.
 */
class ProductPage {
    constructor() {
        attachComponent(this, toaster);
    }

    /**
     * Returns the price of one piece.
     * @returns {Cypress.Chainable<number>} The price.
     */
    getPrice() {
        return cy.get(selectors.price).invoke('text').then(toAmount);
    }

    /**
     * Adds the product to the cart and verifies the shop confirms it.
     * @param {number} quantity - How many pieces.
     */
    addToCart(quantity) {
        Cypress._.times(quantity - 1, () => cy.get(selectors.increase).click());
        cy.get(selectors.quantity).should('have.value', String(quantity));
        cy.get(selectors.addToCart).click();
        this.verifyMessage('Product added to shopping cart.');
    }

    /**
     * Verifies which product is open.
     * @param {string} name - Expected name.
     */
    verifyName(name) {
        cy.get(selectors.name).should('contain.text', name);
    }
}

export default new ProductPage();
