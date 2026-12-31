import shopPage from '@pages/shopPage/shopPage';
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';

describe('Shop: product list', () => {
    const stubbedProducts = [
        { id: 'one', name: 'Sample One', price: 10, in_stock: true },
        { id: 'two', name: 'Sample Two', price: 20, in_stock: false },
    ].map((product) => ({ ...product, is_location_offer: false, is_rental: false, co2_rating: 'A', product_image: { file_name: 'pliers01.avif' } }));

    const sortCases = [
        { description: 'price, lowest first', option: 'Price (Low - High)' },
        { description: 'price, highest first', option: 'Price (High - Low)' },
        { description: 'name, A to Z', option: 'Name (A - Z)' },
        { description: 'name, Z to A', option: 'Name (Z - A)' },
    ];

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
            shopPage.configureProductList({ search: 'hammer' });
            shopPage.checkProductList({ everyNameContains: 'hammer' });
        });

        /**
         * Test Description: Searches for a word no product has and verifies the message.
         */
        it('Says so when a search finds nothing', TEST_TAG_REGRESSION, () => {
            shopPage.configureProductList({ search: 'no-such-product' });
            shopPage.checkProductList({ hasNoResults: true });
        });

        sortCases.forEach(({ description, option }) => {
            /**
             * Test Description: Sorts the list and verifies the order from each product to the next.
             */
            it(`Sorts by ${description}`, TEST_TAG_REGRESSION, () => {
                shopPage.configureProductList({ sortBy: option });
                shopPage.checkProductList({ sortedBy: option });
            });
        });

        /**
         * Test Description: Ticks one category and verifies that only its products stay.
         */
        it('Filters by category', TEST_TAG_REGRESSION, () => {
            shopPage.configureProductList({ categories: { Screwdriver: true } });
            shopPage.checkProductList({ everyNameContains: 'screwdriver' });
        });

        /**
         * Test Description: Ticks a category and sorts, and verifies that the list is both.
         */
        it('Sorts inside a category', TEST_TAG_REGRESSION, () => {
            shopPage.configureProductList({ categories: { Screwdriver: true }, sortBy: 'Price (High - Low)' });
            shopPage.checkProductList({ everyNameContains: 'screwdriver', sortedBy: 'Price (High - Low)' });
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

            // --- Step 2: Verify the list and the marks ---
            shopPage.checkProductList({
                names: ['Sample One', 'Sample Two'],
                outOfStock: { 'Sample One': false, 'Sample Two': true },
            });
        });
    });
});
