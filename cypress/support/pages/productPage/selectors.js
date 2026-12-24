const selectors = {
    name: '[data-test=product-name]', // Product name
    price: '[data-test=unit-price]', // Price of one piece
    quantity: '[data-test=quantity]', // Pieces to add
    increase: '[data-test=increase-quantity]', // Adds one to the quantity
    addToCart: '[data-test=add-to-cart]', // Puts the product in the cart
};

export default selectors;
