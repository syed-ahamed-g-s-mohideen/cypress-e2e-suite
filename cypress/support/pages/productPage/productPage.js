import toaster from '@components/toaster/toaster';
import { attachComponent } from '@utils/attachComponent';
import { toAmount } from '@utils/data';
import { applyOptions, requireExpectations, requireKeys } from '@utils/options';

import selectors from './selectors';

/**
 * Product details page.
 */
class ProductPage {
    /**
     * Takes on the toaster check.
     */
    constructor() {
        attachComponent(this, toaster);
    }

    /**
     * Sets the quantity and optionally adds to cart.
     * @param {object} config - Actions; omitted keys are skipped.
     * @param {number|number[]} [config.quantity] - Target, or targets in turn.
     * @param {number} [config.decreaseBy] - Extra minus presses.
     * @param {boolean} [config.addToCart] - Adds and awaits confirmation.
     * @example
     * productPage.configureProduct({ quantity: 2, addToCart: true });
     */
    configureProduct(config) {
        requireKeys(config, ['quantity', 'decreaseBy', 'addToCart']);
        const { quantity = [], decreaseBy = 0, addToCart } = config;

        [quantity].flat().forEach((wanted) => this.#configureQuantity(wanted));
        Cypress._.times(decreaseBy, () => cy.get(selectors.decrease).click());
        if (addToCart) {
            cy.get(selectors.addToCart).click();
            this.verifyMessage('Product added to shopping cart.');
        }
    }

    /**
     * Verifies the product page.
     * @param {object} expected - Checks; omitted keys are skipped.
     * @param {string} [expected.name] - Product name.
     * @param {number} [expected.quantity] - Quantity box value.
     * @param {number} [expected.price] - Unit price.
     * @example
     * productPage.checkProduct({ name: 'Claw Hammer', quantity: 1 });
     */
    checkProduct(expected) {
        requireExpectations(expected, ['name', 'quantity', 'price']);
        applyOptions(this, expected, { name: this.#checkName, quantity: this.#checkQuantity, price: this.#checkPrice });
    }

    /**
     * Verifies the name.
     * @param {string} name - Product name.
     */
    #checkName(name) {
        cy.get(selectors.name).should('contain.text', name);
    }

    /**
     * Verifies the quantity box.
     * @param {number} quantity - Pieces.
     */
    #checkQuantity(quantity) {
        cy.get(selectors.quantity).should('have.value', String(quantity));
    }

    /**
     * Verifies the unit price.
     * @param {number} price - Amount.
     */
    #checkPrice(price) {
        cy.get(selectors.price).should(($price) => expect(toAmount($price.text())).to.equal(price));
    }

    /**
     * Steps the quantity to a target.
     * @param {number} quantity - Target.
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
