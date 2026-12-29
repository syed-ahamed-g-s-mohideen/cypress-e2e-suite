import contactPage from '@pages/contactPage/contactPage';
import shopPage from '@pages/shopPage/shopPage';
import { TEST_TAG_ACCESSIBILITY } from '@utils/tags';

describe('Accessibility - Shop', () => {
    const pages = [
        // Known problems of the site: language switcher label mismatch and checkbox lists nested inside lists.
        { name: 'Shop product list', page: shopPage, knownRules: ['label-content-name-mismatch', 'list'] },
        // Known problem of the site: language switcher label mismatch.
        { name: 'Shop contact form', page: contactPage, knownRules: ['label-content-name-mismatch'] },
    ];

    pages.forEach(({ name, page, knownRules }) => {
        /**
         * Test Description: Opens the page and verifies that it breaks no critical or serious accessibility rule.
         */
        it(`${name} has no critical or serious problem`, TEST_TAG_ACCESSIBILITY, () => {
            page.open();
            page.verifyAccessibility({ knownRules });
        });
    });
});
