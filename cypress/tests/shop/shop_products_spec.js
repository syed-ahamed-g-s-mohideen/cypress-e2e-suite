import shopPage from '@pages/shopPage/shopPage';
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';

describe('Shop: product list', () => {
    const stubbedProducts = [
        { id: 'one', name: 'Sample One', price: 10, in_stock: true },
        { id: 'two', name: 'Sample Two', price: 20, in_stock: false },
    ].map((product) => ({ ...product, is_location_offer: false, is_rental: false, co2_rating: 'A', product_image: { file_name: 'pliers01.avif' } }));

    context('Real products', () => {
        /**
         * Opens the product list before each test.
         */
        beforeEach('Open the shop', () => {
            shopPage.open();
        });

        /**
         * Test Description: Searches by a word and verifies that only products with that word are listed.
         */
        it('Lists only products that match a search', TEST_TAG_SMOKE, () => {
            shopPage.search('hammer');
            shopPage.verifyEveryName('hammer');
        });

        /**
         * Test Description: Searches for a word no product has and verifies the message.
         */
        it('Says so when a search finds nothing', TEST_TAG_REGRESSION, () => {
            shopPage.search('no-such-product');
            shopPage.verifyNoResults();
        });

        /**
         * Test Description: Sorts by price and verifies that prices rise from first to last.
         */
        it('Sorts by price, lowest first', TEST_TAG_REGRESSION, () => {
            shopPage.sortBy('Price (Low - High)');
            shopPage.verifyPricesRise();
        });

        /**
         * Test Description: Ticks one category and verifies that only its products stay.
         */
        it('Filters by category', TEST_TAG_REGRESSION, () => {
            shopPage.filterByCategory('Screwdriver');
            shopPage.verifyEveryName('screwdriver');
        });
    });

    context('Controlled products', () => {
        /**
         * Test Description: Makes the shop list one product in stock and one that is not, and verifies which one is marked.
         */
        it('Marks a product that is out of stock', TEST_TAG_REGRESSION, () => {
            // --- Step 1: Decide what the shop lists, so the test does not depend on today's stock ---
            shopPage.stubProducts(stubbedProducts);
            shopPage.open();
            shopPage.verifyNames(['Sample One', 'Sample Two']);

            // --- Step 2: Verify the marks ---
            shopPage.verifyOutOfStock('Sample One', false);
            shopPage.verifyOutOfStock('Sample Two', true);
        });
    });
});
