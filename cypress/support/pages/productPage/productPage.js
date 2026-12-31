import toaster from '@components/toaster/toaster';
import { attachComponent } from '@utils/attachComponent';
import { toAmount } from '@utils/data';
import { requireExpectations, requireKeys } from '@utils/options';

import selectors from './selectors';

/**
 * The details of one product.
 */
class ProductPage {
    /**
     * Takes on the toaster check.
     */
    constructor() {
        attachComponent(this, toaster);
    }

    /**
     * Sets how many pieces to buy with the buttons beside the box, then adds them to the cart.
     * @param {object} config - What to do. A value left out is left alone.
     * @param {number|number[]} [config.quantity] - Pieces wanted, one or more, or several set one after another.
     * @param {number} [config.decreaseBy] - Presses of the minus button, after the quantity is set.
     * @param {boolean} [config.addToCart] - True to add them and wait until the shop confirms it.
     * @example
     * productPage.configureProduct({ quantity: 2, addToCart: true });
     */
    configureProduct(config) {
        requireKeys(config, ['quantity', 'decreaseBy', 'addToCart']);
        const { quantity, decreaseBy, addToCart } = config;

        if (quantity !== undefined) [quantity].flat().forEach((wanted) => this.#configureQuantity(wanted));
        if (decreaseBy !== undefined) Cypress._.times(decreaseBy, () => cy.get(selectors.decrease).click());
        if (addToCart) {
            cy.get(selectors.addToCart).click();
            this.verifyMessage('Product added to shopping cart.');
        }
    }

    /**
     * Verifies what the product page shows.
     * @param {object} expected - What the page must show. A value left out is not checked.
     * @param {string} [expected.name] - Product name.
     * @param {number} [expected.quantity] - Content of the quantity box.
     * @param {number} [expected.price] - Price of one piece.
     * @example
     * productPage.checkProduct({ name: 'Claw Hammer', quantity: 1 });
     */
    checkProduct(expected) {
        requireExpectations(expected, ['name', 'quantity', 'price']);
        const { name, quantity, price } = expected;

        if (name !== undefined) cy.get(selectors.name).should('contain.text', name);
        if (quantity !== undefined) cy.get(selectors.quantity).should('have.value', String(quantity));
        if (price !== undefined) {
            cy.get(selectors.price).should(($price) => expect(toAmount($price.text())).to.equal(price));
        }
    }

    /**
     * Presses plus or minus until the box holds a quantity.
     * @param {number} quantity - Pieces wanted.
     */
    #configureQuantity(quantity) {
        if (!Number.isInteger(quantity) || quantity < 1) throw new Error(`Invalid quantity "${quantity}".`);
        cy.get(selectors.quantity).invoke('val').then((value) => {
            const steps = quantity - Number(value);
            const button = steps > 0 ? selectors.increase : selectors.decrease;
            Cypress._.times(Math.abs(steps), () => cy.get(button).click());
        });
        cy.get(selectors.quantity).should('have.value', String(quantity));
    }
}

export default new ProductPage();
