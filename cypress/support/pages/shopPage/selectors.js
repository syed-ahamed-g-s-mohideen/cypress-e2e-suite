const selectors = {
    search: {
        input: '[data-test=search-query]', // Search field
        submit: '[data-test=search-submit]', // Runs the search
        caption: '[data-test=search-caption]', // Repeats the searched text
        noResults: '[data-test=no-results]', // Shown when nothing matches
    },
    sort: '[data-test=sort]', // Order of the list
    pickedSort: '[data-test=sort] option:selected', // The picked order
    categoryLabel: '[data-test=filters] label', // Category filters, by their text
    categoryCheckbox: 'input', // Box inside a category label
    card: 'a.card[data-test^=product-]', // One product in the list
    productName: '[data-test=product-name]', // Name on a card
    productPrice: '[data-test=product-price]', // Price on a card
    outOfStock: '[data-test=out-of-stock]', // Mark of a product that is out of stock
};

export default selectors;
