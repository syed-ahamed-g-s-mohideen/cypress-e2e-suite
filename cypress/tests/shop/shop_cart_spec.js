import cartPage from '@pages/cartPage/cartPage';
import productPage from '@pages/productPage/productPage';
import shopPage from '@pages/shopPage/shopPage';
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';

describe('Shop: cart', () => {
    /**
     * Opens a product in stock.
     */
    beforeEach('Open a product', function () {
        shopPage.open();
        shopPage.openAvailableProduct().then((product) => {
            this.product = product;
            productPage.checkProduct({ ...product, quantity: 1 });
        });
    });

    /**
     * Test Description: amounts and removal.
     */
    it('Adds a product, counts it and removes it', TEST_TAG_SMOKE, function () {
        const { name, price } = this.product;

        productPage.configureProduct({ quantity: 2, addToCart: true });
        cartPage.checkCart({ count: 2 });
        cartPage.open();
        cartPage.checkCart({ lines: [{ name, quantity: 2, price }], isEmpty: false });

        cartPage.configureCart({ remove: [name] });
        cartPage.checkCart({ isEmpty: true });
    });

    /**
     * Test Description: amounts follow the quantity.
     */
    it('Works out the amounts again when the quantity changes', TEST_TAG_REGRESSION, function () {
        const { name, price } = this.product;

        productPage.configureProduct({ addToCart: true });
        cartPage.open();
        cartPage.checkCart({ lines: [{ name, quantity: 1, price }], count: 1 });

        cartPage.configureCart({ quantities: { [name]: 3 } });
        cartPage.checkCart({ lines: [{ name, quantity: 3, price }], count: 3 });
    });

    /**
     * Test Description: minus stops at one.
     */
    it('Never goes below one piece', TEST_TAG_REGRESSION, function () {
        productPage.checkProduct({ name: this.product.name, quantity: 1 });
        productPage.configureProduct({ decreaseBy: 1 });
        productPage.checkProduct({ quantity: 1 });
        productPage.configureProduct({ quantity: [3, 2] });
        productPage.checkProduct({ quantity: 2 });
    });
});
