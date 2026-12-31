import contactPage from '@pages/contactPage/contactPage';
import shopPage from '@pages/shopPage/shopPage';
import { TEST_TAG_ACCESSIBILITY } from '@utils/tags';

describe('Accessibility - Shop', () => {
    const pages = [
        // Site's known label mismatch and nested checkbox lists.
        { name: 'Shop product list', page: shopPage, knownRules: ['label-content-name-mismatch', 'list'] },
        // Site's known label mismatch.
        { name: 'Shop contact form', page: contactPage, knownRules: ['label-content-name-mismatch'] },
    ];

    pages.forEach(({ name, page, knownRules }) => {
        /**
         * Test Description: critical and serious rules on a shop page.
         */
        it(`${name} has no critical or serious problem`, TEST_TAG_ACCESSIBILITY, () => {
            page.open();
            page.verifyAccessibility({ knownRules });
        });
    });
});
