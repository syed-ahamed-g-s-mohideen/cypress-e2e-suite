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
         * Opens the product list.
         */
        beforeEach('Open the shop', () => {
            shopPage.open();
        });

        /**
         * Test Description: results all match the word.
         */
        it('Lists only products that match a search', TEST_TAG_SMOKE, () => {
            shopPage.configureProductList({ search: 'hammer' });
            shopPage.checkProductList({ everyNameContains: 'hammer' });
        });

        /**
         * Test Description: the no-results message.
         */
        it('Says so when a search finds nothing', TEST_TAG_REGRESSION, () => {
            shopPage.configureProductList({ search: 'no-such-product' });
            shopPage.checkProductList({ hasNoResults: true });
        });

        sortCases.forEach(({ description, option }) => {
            /**
             * Test Description: order across neighbouring products.
             */
            it(`Sorts by ${description}`, TEST_TAG_REGRESSION, () => {
                shopPage.configureProductList({ sortBy: option });
                shopPage.checkProductList({ sortedBy: option });
            });
        });

        /**
         * Test Description: only the ticked category stays.
         */
        it('Filters by category', TEST_TAG_REGRESSION, () => {
            shopPage.configureProductList({ categories: { Screwdriver: true } });
            shopPage.checkProductList({ everyNameContains: 'screwdriver' });
        });

        /**
         * Test Description: filter and sort together.
         */
        it('Sorts inside a category', TEST_TAG_REGRESSION, () => {
            shopPage.configureProductList({ categories: { Screwdriver: true }, sortBy: 'Price (High - Low)' });
            shopPage.checkProductList({ everyNameContains: 'screwdriver', sortedBy: 'Price (High - Low)' });
        });
    });

    context('Controlled products', () => {
        /**
         * Test Description: only the unavailable product is marked.
         */
        it('Marks a product that is out of stock', TEST_TAG_REGRESSION, () => {
            // Stubbed so today's stock does not matter.
            shopPage.open({ products: stubbedProducts });

            shopPage.checkProductList({
                names: ['Sample One', 'Sample Two'],
                outOfStock: { 'Sample One': false, 'Sample Two': true },
            });
        });
    });
});
