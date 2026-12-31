import cartPage from '@pages/cartPage/cartPage';
import productPage from '@pages/productPage/productPage';
import shopPage from '@pages/shopPage/shopPage';
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';

describe('Shop: cart', () => {
    /**
     * Opens the page of a product that is in stock before each test.
     */
    beforeEach('Open a product', function () {
        shopPage.open();
        shopPage.getAvailableProduct().then((name) => {
            this.product = name;
            shopPage.openProduct(name);
        });
    });

    /**
     * Test Description: Adds two pieces of a product, verifies the amounts in the cart, then removes it.
     */
    it('Adds a product, counts it and removes it', TEST_TAG_SMOKE, function () {
        const name = this.product;

        productPage.getPrice().then((price) => {
            // --- Step 1: Add two pieces and verify the cart ---
            productPage.configureProduct({ quantity: 2, addToCart: true });
            cartPage.checkCart({ count: 2 });
            cartPage.open();
            cartPage.checkCart({ lines: [{ name, quantity: 2, price }] });

            // --- Step 2: Remove it ---
            cartPage.configureCart({ remove: [name] });
            cartPage.checkCart({ isEmpty: true });
        });
    });

    /**
     * Test Description: Changes the number of pieces in the cart and verifies the amounts follow.
     */
    it('Works out the amounts again when the quantity changes', TEST_TAG_REGRESSION, function () {
        const name = this.product;

        productPage.getPrice().then((price) => {
            productPage.configureProduct({ addToCart: true });
            cartPage.open();
            cartPage.checkCart({ lines: [{ name, quantity: 1, price }], count: 1 });

            cartPage.configureCart({ quantities: { [name]: 3 } });
            cartPage.checkCart({ lines: [{ name, quantity: 3, price }], count: 3 });
        });
    });

    /**
     * Test Description: Presses minus at one piece and verifies that the quantity stays at one.
     */
    it('Never goes below one piece', TEST_TAG_REGRESSION, function () {
        productPage.checkProduct({ name: this.product, quantity: 1 });
        productPage.configureProduct({ decreaseBy: 1 });
        productPage.checkProduct({ quantity: 1 });
        productPage.configureProduct({ quantity: 3 });
        productPage.configureProduct({ quantity: 2 });
        productPage.checkProduct({ quantity: 2 });
    });
});
