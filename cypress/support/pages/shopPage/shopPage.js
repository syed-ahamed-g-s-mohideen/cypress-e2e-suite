import { SITES } from '@common/sites';
import { TIMEOUTS } from '@common/timeouts';
import accessibility from '@components/accessibility/accessibility';
import { attachComponent } from '@utils/attachComponent';
import { byName, byPrice, toAmount, uniqueName } from '@utils/data';
import { requireChoice, requireExpectations, requireKeys } from '@utils/options';

import selectors from './selectors';

const PRODUCTS_API = /\/products(\/search)?(\?|$)/;

// What each order reads from the cards, how it compares two of them, and whether it runs backwards.
const ORDERS = {
    'Name (A - Z)': { read: 'productName', compare: byName, isReversed: false },
    'Name (Z - A)': { read: 'productName', compare: byName, isReversed: true },
    'Price (Low - High)': { read: 'productPrice', compare: byPrice, isReversed: false },
    'Price (High - Low)': { read: 'productPrice', compare: byPrice, isReversed: true },
};

/**
 * The shop's product list, with its search, sort and filters.
 */
class ShopPage {
    /**
     * Takes on the accessibility check.
     */
    constructor() {
        attachComponent(this, accessibility);
    }

    /**
     * Opens the product list and waits until products are shown.
     * @param {object} [options] - How to open it.
     * @param {Array<object>} [options.products] - Items, as the products API returns them, that the shop lists in
     * place of its own.
     */
    open({ products } = {}) {
        if (products !== undefined) this.#stubProducts(products);
        cy.visit(SITES.shop);
        cy.get(selectors.card, { timeout: TIMEOUTS.pageReady }).should('have.length.at.least', 1);
    }

    /**
     * Searches, sorts and filters the list. Each step waits for the list to answer.
     * @param {object} config - What to do. A value left out is left alone.
     * @param {string} [config.search] - Text to search the names for.
     * @param {string} [config.sortBy] - Option text, e.g. 'Price (Low - High)'.
     * @param {Object<string, boolean>} [config.categories] - By category name: true ticks it, false unticks it.
     * @example
     * shopPage.configureProductList({ categories: { Screwdriver: true }, sortBy: 'Name (Z - A)' });
     */
    configureProductList(config) {
        requireKeys(config, ['search', 'sortBy', 'categories']);
        const { search, sortBy, categories = {} } = config;

        if (search !== undefined) this.#configureSearch(search);
        Object.entries(categories).forEach(([name, isTicked]) => this.#configureCategory(name, isTicked));
        if (sortBy !== undefined) this.#configureSort(sortBy);
    }

    /**
     * Opens the first product that can be bought today, since the shop's stock changes, and waits for its page.
     * @returns {Cypress.Chainable<{name: string, price: number}>} Its name and the price its card showed.
     */
    openAvailableProduct() {
        return cy.get(selectors.card).not(`:has(${selectors.outOfStock})`).first().then(($card) => {
            const name = $card.find(selectors.productName).text().trim();
            const price = toAmount($card.find(selectors.productPrice).text());

            cy.wrap($card).click();
            cy.location('pathname').should('include', '/product/');
            cy.get(selectors.productName).should('contain.text', name);
            return cy.wrap({ name, price });
        });
    }

    /**
     * Verifies what the list shows.
     * @param {object} expected - What the list must show. A value left out is not checked.
     * @param {string[]} [expected.names] - Every product name, in order.
     * @param {string} [expected.everyNameContains] - Text each listed name contains, in any case.
     * @param {string} [expected.sortedBy] - Option text of the order the list must be in.
     * @param {boolean} [expected.hasNoResults] - True when the list must say that nothing was found.
     * @param {Object<string, boolean>} [expected.outOfStock] - By name: whether the product is marked.
     * @example
     * shopPage.checkProductList({ everyNameContains: 'hammer' });
     */
    checkProductList(expected) {
        requireExpectations(expected, ['names', 'everyNameContains', 'sortedBy', 'hasNoResults', 'outOfStock']);
        const { names, everyNameContains, sortedBy, hasNoResults, outOfStock = {} } = expected;

        if (names !== undefined) this.#checkNames(names);
        if (everyNameContains !== undefined) this.#checkEveryName(everyNameContains);
        if (sortedBy !== undefined) this.#checkOrder(sortedBy);
        if (hasNoResults !== undefined) this.#checkNoResults(hasNoResults);
        Object.entries(outOfStock).forEach(([name, isOut]) => {
            this.#getCard(name).find(selectors.outOfStock).should(isOut ? 'be.visible' : 'not.exist');
        });
    }

    /**
     * Returns a product's card by its whole name, since one name can be part of another.
     * @param {string} name - Product name.
     * @returns {Cypress.Chainable<JQuery<HTMLElement>>} The Cypress chainable object for the card.
     */
    #getCard(name) {
        const wholeName = new RegExp(`^\\s*${Cypress._.escapeRegExp(name)}\\s*$`);
        return cy.contains(selectors.productName, wholeName).closest(selectors.card);
    }

    /**
     * Returns the box of a category. Ask again after a change, since the list is drawn anew.
     * @param {string} name - Category name.
     * @returns {Cypress.Chainable<JQuery<HTMLElement>>} The box.
     */
    #getCategoryBox(name) {
        return cy.contains(selectors.categoryLabel, name).find(selectors.categoryCheckbox);
    }

    /**
     * Makes the shop list the given products. Takes effect for pages opened afterwards.
     * @param {Array<object>} products - Items as the products API returns them.
     */
    #stubProducts(products) {
        const { length } = products;
        const body = { current_page: 1, data: products, from: 1, last_page: 1, per_page: 9, to: length, total: length };
        // The shop asks with the QUERY method. The browser's own permission request goes to the site as usual.
        cy.intercept(PRODUCTS_API, (request) => {
            if (request.method === 'OPTIONS') request.continue();
            else request.reply({ statusCode: 200, body });
        });
    }

    /**
     * Searches the products by name and waits for the list the shop sends for it.
     * @param {string} text - The search text.
     */
    #configureSearch(text) {
        cy.get(selectors.search.input).clear();
        cy.get(selectors.search.input).type(text);
        this.#waitForProducts(() => cy.get(selectors.search.submit).click());
        cy.get(selectors.search.caption).should('contain.text', text);
    }

    /**
     * Picks an order and waits for the list the shop sends for it.
     * @param {string} option - Option text.
     */
    #configureSort(option) {
        requireChoice('sortBy', option, Object.keys(ORDERS));
        this.#waitForProducts(() => cy.get(selectors.sort).select(option));
        cy.get(selectors.pickedSort).should('have.text', option);
    }

    /**
     * Ticks or unticks a category and waits for the list the shop sends for it.
     * @param {string} name - Category name.
     * @param {boolean} isTicked - Whether it must end up ticked.
     */
    #configureCategory(name, isTicked) {
        this.#getCategoryBox(name).then(($checkbox) => {
            if ($checkbox.prop('checked') !== isTicked) this.#waitForProducts(() => this.#getCategoryBox(name).click());
        });
        this.#getCategoryBox(name).should(isTicked ? 'be.checked' : 'not.be.checked');
    }

    /**
     * Does something that makes the shop ask for products, and waits until the answer is listed.
     * @param {() => void} action - What to do.
     */
    #waitForProducts(action) {
        const alias = uniqueName('products');

        cy.intercept(PRODUCTS_API, (request) => {
            if (request.method !== 'OPTIONS') request.alias = alias;
        });
        action();
        // The list is drawn after the answer arrives, so wait until it holds as many products as the answer.
        cy.wait(`@${alias}`).its('response.body.data').then((products) => {
            cy.get(selectors.card).should('have.length', products.length);
        });
    }

    /**
     * Verifies the products listed, in order.
     * @param {string[]} names - Expected names.
     */
    #checkNames(names) {
        cy.get(selectors.productName).should(($names) => {
            expect([...$names].map((name) => name.innerText.trim())).to.deep.equal(names);
        });
    }

    /**
     * Verifies that products are listed and each name contains a text.
     * @param {string} text - The text, in any case.
     */
    #checkEveryName(text) {
        cy.get(selectors.productName).should(($names) => {
            expect($names, 'listed products').to.have.length.at.least(1);
            const names = [...$names].map((name) => name.innerText.trim());
            const others = names.filter((name) => !name.toLowerCase().includes(text.toLowerCase()));
            expect(others, `listed products without "${text}" in their name`).to.deep.equal([]);
        });
    }

    /**
     * Verifies that the list is in an order, from one product to the next.
     * @param {string} option - Option text of the order.
     */
    #checkOrder(option) {
        requireChoice('sortedBy', option, Object.keys(ORDERS));
        const { read, compare, isReversed } = ORDERS[option];

        cy.get(selectors[read]).should(($values) => {
            const shown = [...$values].map((value) => value.innerText.trim());
            expect(shown.length, 'number of products').to.be.at.least(2);
            const rising = [...shown].sort(compare);
            expect(shown).to.deep.equal(isReversed ? rising.reverse() : rising);
        });
    }

    /**
     * Verifies whether the list says that nothing was found.
     * @param {boolean} hasNoResults - True when it must say so and list nothing, false when it must list products.
     */
    #checkNoResults(hasNoResults) {
        if (hasNoResults) {
            cy.get(selectors.search.noResults).should('be.visible').and('contain.text', 'There are no products found.');
            cy.get(selectors.card).should('not.exist');
            return;
        }
        cy.get(selectors.search.noResults).should('not.exist');
        cy.get(selectors.card).should('have.length.at.least', 1);
    }
}

export default new ShopPage();
