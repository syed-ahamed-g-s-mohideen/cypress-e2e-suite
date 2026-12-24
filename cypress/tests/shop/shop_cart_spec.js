import cartPage from '@pages/cartPage/cartPage';
import productPage from '@pages/productPage/productPage';
import shopPage from '@pages/shopPage/shopPage';
import { TEST_TAG_SMOKE } from '@utils/tags';

describe('Shop: cart', () => {
    /**
     * Test Description: Adds two pieces of a product, verifies the amounts in the cart, then removes it.
     */
    it('Adds a product, counts it and removes it', TEST_TAG_SMOKE, () => {
        shopPage.open();
        shopPage.getAvailableProduct().then((product) => {
            // --- Step 1: Open a product that is in stock ---
            shopPage.openProduct(product);
            productPage.verifyName(product);

            // --- Step 2: Add two pieces and verify the cart ---
            productPage.getPrice().then((price) => {
                productPage.addToCart(2);
                cartPage.verifyCount(2);
                cartPage.open();
                cartPage.verifyOnlyLine(product, { quantity: 2, price });
            });

            // --- Step 3: Remove it ---
            cartPage.remove(product);
            cartPage.verifyEmpty();
        });
    });
});
