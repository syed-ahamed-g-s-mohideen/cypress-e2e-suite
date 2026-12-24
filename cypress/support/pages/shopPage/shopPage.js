import { SITES } from '@common/sites';
import { TIMEOUTS } from '@common/timeouts';
import accessibility from '@components/accessibility/accessibility';
import { attachComponent } from '@utils/attachComponent';
import { toAmount } from '@utils/data';

import selectors from './selectors';

const PRODUCTS_API = /\/products(\?|$)/;

/**
 * The shop's product list, with its search, sort and filters.
 */
class ShopPage {
    constructor() {
        attachComponent(this, accessibility);
    }

    /**
     * Opens the product list and waits until products are shown.
     */
    open() {
        cy.visit(SITES.shop);
        cy.get(selectors.card, { timeout: TIMEOUTS.pageReady }).should('have.length.at.least', 1);
    }

    /**
     * Makes the shop list the given products instead of its own. Call before opening the page.
     * @param {Array<object>} products - Items as the products API returns them.
     */
    stubProducts(products) {
        const body = { current_page: 1, data: products, from: 1, last_page: 1, per_page: 9, to: products.length, total: products.length };
        // The shop asks with the QUERY method. The browser's own permission request goes to the site as usual.
        cy.intercept(PRODUCTS_API, (request) => {
            if (request.method === 'OPTIONS') request.continue();
            else request.reply({ statusCode: 200, body });
        });
    }

    /**
     * Searches the products by name.
     * @param {string} text - The search text.
     */
    search(text) {
        cy.get(selectors.search.input).clear();
        cy.get(selectors.search.input).type(text);
        cy.get(selectors.search.submit).click();
        cy.get(selectors.search.caption).should('contain.text', text);
    }

    /**
     * Sorts the list.
     * @param {string} option - Option text, e.g. 'Price (Low - High)'.
     */
    sortBy(option) {
        cy.get(selectors.sort).select(option);
    }

    /**
     * Ticks a category in the filters.
     * @param {string} category - Category name.
     */
    filterByCategory(category) {
        cy.contains(selectors.categoryLabel, category).find(selectors.categoryCheckbox).check();
    }

    /**
     * Returns a product that can be bought today, since the shop's stock changes.
     * @returns {Cypress.Chainable<string>} Its name.
     */
    getAvailableProduct() {
        return cy.get(selectors.card).not(`:has(${selectors.outOfStock})`).first().find(selectors.productName).invoke('text').then((name) => name.trim());
    }

    /**
     * Returns a product's card by its whole name, since one name can be part of another.
     * @param {string} name - Product name.
     * @returns {Cypress.Chainable<JQuery<HTMLElement>>} The Cypress chainable object for the card.
     */
    getCard(name) {
        return cy.contains(selectors.productName, new RegExp(`^\\s*${Cypress._.escapeRegExp(name)}\\s*$`)).closest(selectors.card);
    }

    /**
     * Opens a product from the list.
     * @param {string} name - Product name.
     */
    openProduct(name) {
        this.getCard(name).click();
    }

    /**
     * Verifies that products are listed and each name contains a text.
     * @param {string} text - The text, in any case.
     */
    verifyEveryName(text) {
        cy.get(selectors.productName).should(($names) => {
            expect($names, 'listed products').to.have.length.at.least(1);
            const others = [...$names].map((name) => name.innerText.trim()).filter((name) => !name.toLowerCase().includes(text.toLowerCase()));
            expect(others, `listed products without "${text}" in their name`).to.deep.equal([]);
        });
    }

    /**
     * Verifies the products listed, in order.
     * @param {string[]} names - Expected names.
     */
    verifyNames(names) {
        cy.get(selectors.productName).should(($names) => {
            expect([...$names].map((name) => name.innerText.trim())).to.deep.equal(names);
        });
    }

    /**
     * Verifies that prices never drop from one product to the next.
     */
    verifyPricesRise() {
        cy.get(selectors.productPrice).should(($prices) => {
            const prices = [...$prices].map((price) => toAmount(price.innerText));
            expect(prices.length, 'number of prices').to.be.at.least(2);
            expect(prices).to.deep.equal([...prices].sort((a, b) => a - b));
        });
    }

    /**
     * Verifies the message shown when a search finds nothing.
     */
    verifyNoResults() {
        cy.get(selectors.search.noResults).should('be.visible').and('contain.text', 'There are no products found.');
        cy.get(selectors.card).should('not.exist');
    }

    /**
     * Verifies whether a product is marked out of stock.
     * @param {string} name - Product name.
     * @param {boolean} isOut - Whether the mark must be there.
     */
    verifyOutOfStock(name, isOut) {
        this.getCard(name).find(selectors.outOfStock).should(isOut ? 'be.visible' : 'not.exist');
    }
}

export default new ShopPage();
