const selectors = {
    link: '[data-test=nav-cart]', // Cart link in the page header
    count: '[data-test=cart-quantity]', // Pieces shown on the cart link
    cart: 'app-cart', // The whole cart
    lines: 'app-cart tbody tr', // One row per product
    title: '[data-test=product-title]', // Product name in a line
    quantity: '[data-test=product-quantity]', // Pieces in a line
    linePrice: '[data-test=line-price]', // Price of a line
    total: '[data-test=cart-total]', // Price of the cart
    remove: 'a.btn-danger', // Removes a line
};

export default selectors;
