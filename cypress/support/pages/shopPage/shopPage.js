import { SITES } from '@common/sites';
import { TIMEOUTS } from '@common/timeouts';
import accessibility from '@components/accessibility/accessibility';
import { attachComponent } from '@utils/attachComponent';
import { byName, byPrice, toAmount, uniqueName } from '@utils/data';
import { applyOptions, requireChoice, requireExpectations, requireKeys } from '@utils/options';

import selectors from './selectors';

const PRODUCTS_API = /\/products(\/search)?(\?|$)/;

// Card value, comparison and direction of each order.
const ORDERS = {
    'Name (A - Z)': { read: 'productName', compare: byName, isReversed: false },
    'Name (Z - A)': { read: 'productName', compare: byName, isReversed: true },
    'Price (Low - High)': { read: 'productPrice', compare: byPrice, isReversed: false },
    'Price (High - Low)': { read: 'productPrice', compare: byPrice, isReversed: true },
};

/**
 * Product list with search, sort and filters.
 */
class ShopPage {
    /**
     * Takes on the accessibility check.
     */
    constructor() {
        attachComponent(this, accessibility);
    }

    /**
     * Opens the product list.
     * @param {object} [options] - Settings.
     * @param {Array<object>} [options.products] - Stubbed API products.
     */
    open({ products } = {}) {
        if (products !== undefined) this.#stubProducts(products);
        cy.visit(SITES.shop);
        cy.get(selectors.card, { timeout: TIMEOUTS.pageReady }).should('have.length.at.least', 1);
    }

    /**
     * Searches, filters and sorts.
     * @param {object} config - Actions; omitted keys are skipped.
     * @param {string} [config.search] - Search text.
     * @param {string} [config.sortBy] - Option text.
     * @param {Object<string, boolean>} [config.categories] - Ticked state by name.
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
     * Opens the first product in stock.
     * @returns {Cypress.Chainable<{name: string, price: number}>} Name and card price.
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
     * Verifies the list.
     * @param {object} expected - Checks; omitted keys are skipped.
     * @param {string[]} [expected.names] - All names, in order.
     * @param {string} [expected.everyNameContains] - Text in every name, any case.
     * @param {string} [expected.sortedBy] - Order option text.
     * @param {boolean} [expected.hasNoResults] - Whether nothing was found.
     * @param {Object<string, boolean>} [expected.outOfStock] - Out of stock mark by name.
     * @example
     * shopPage.checkProductList({ everyNameContains: 'hammer' });
     */
    checkProductList(expected) {
        requireExpectations(expected, ['names', 'everyNameContains', 'sortedBy', 'hasNoResults', 'outOfStock']);
        const { outOfStock = {} } = expected;

        applyOptions(this, expected, {
            names: this.#checkNames,
            everyNameContains: this.#checkEveryName,
            sortedBy: this.#checkOrder,
            hasNoResults: this.#checkNoResults,
        });
        Object.entries(outOfStock).forEach(([name, isOut]) => {
            this.#getCard(name).find(selectors.outOfStock).should(isOut ? 'be.visible' : 'not.exist');
        });
    }

    /**
     * Finds a card by exact name.
     * @param {string} name - Product name.
     * @returns {Cypress.Chainable<JQuery<HTMLElement>>} Card.
     */
    #getCard(name) {
        const wholeName = new RegExp(`^\\s*${Cypress._.escapeRegExp(name)}\\s*$`);
        return cy.contains(selectors.productName, wholeName).closest(selectors.card);
    }

    /**
     * Finds a category's box.
     * @param {string} name - Category name.
     * @returns {Cypress.Chainable<JQuery<HTMLElement>>} Fresh box.
     */
    #getCategoryBox(name) {
        return cy.contains(selectors.categoryLabel, name).find(selectors.categoryCheckbox);
    }

    /**
     * Stubs the product list for later visits.
     * @param {Array<object>} products - API products.
     */
    #stubProducts(products) {
        const { length } = products;
        const body = { current_page: 1, data: products, from: 1, last_page: 1, per_page: 9, to: length, total: length };
        // The shop uses the QUERY method; let the preflight through.
        cy.intercept(PRODUCTS_API, (request) => {
            if (request.method === 'OPTIONS') request.continue();
            else request.reply({ statusCode: 200, body });
        });
    }

    /**
     * Searches and awaits the results.
     * @param {string} text - Search text.
     */
    #configureSearch(text) {
        cy.get(selectors.search.input).clear();
        cy.get(selectors.search.input).type(text);
        this.#waitForProducts(() => cy.get(selectors.search.submit).click());
        cy.get(selectors.search.caption).should('contain.text', text);
    }

    /**
     * Sorts and awaits the results.
     * @param {string} option - Option text.
     */
    #configureSort(option) {
        requireChoice('sortBy', option, Object.keys(ORDERS));
        this.#waitForProducts(() => cy.get(selectors.sort).select(option));
        cy.get(selectors.pickedSort).should('have.text', option);
    }

    /**
     * Sets a category and awaits the results.
     * @param {string} name - Category name.
     * @param {boolean} isTicked - Target state.
     */
    #configureCategory(name, isTicked) {
        this.#getCategoryBox(name).then(($checkbox) => {
            if ($checkbox.prop('checked') !== isTicked) this.#waitForProducts(() => this.#getCategoryBox(name).click());
        });
        this.#getCategoryBox(name).should(isTicked ? 'be.checked' : 'not.be.checked');
    }

    /**
     * Runs an action and awaits the redrawn list.
     * @param {() => void} action - Triggers the request.
     */
    #waitForProducts(action) {
        const alias = uniqueName('products');

        cy.intercept(PRODUCTS_API, (request) => {
            if (request.method !== 'OPTIONS') request.alias = alias;
        });
        action();
        // The list redraws after the response.
        cy.wait(`@${alias}`).its('response.body.data').then((products) => {
            cy.get(selectors.card).should('have.length', products.length);
        });
    }

    /**
     * Verifies names in order.
     * @param {string[]} names - Expected names.
     */
    #checkNames(names) {
        cy.get(selectors.productName).should(($names) => {
            expect([...$names].map((name) => name.innerText.trim())).to.deep.equal(names);
        });
    }

    /**
     * Verifies every name holds a text.
     * @param {string} text - Any case.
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
     * Verifies the sort order.
     * @param {string} option - Order option text.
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
     * Verifies the no-results message.
     * @param {boolean} hasNoResults - Expected state.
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
