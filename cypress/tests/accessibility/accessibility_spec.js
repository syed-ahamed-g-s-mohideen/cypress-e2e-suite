import contactPage from '@pages/contactPage/contactPage';
import peoplePage from '@pages/peoplePage/peoplePage';
import recordsPage from '@pages/recordsPage/recordsPage';
import shopPage from '@pages/shopPage/shopPage';
import tasksPage from '@pages/tasksPage/tasksPage';
import { TEST_TAG_ACCESSIBILITY } from '@utils/tags';

describe('Accessibility', () => {
    const pages = [
        { name: 'Shop product list', page: shopPage },
        { name: 'Shop contact form', page: contactPage },
        // Known problems of the site: a search button and a page size list without a name, and an image without a text.
        { name: 'Records', page: recordsPage, knownRules: ['button-name', 'image-alt', 'select-name'] },
        { name: 'Sortable table', page: peoplePage },
        { name: 'Task list', page: tasksPage },
    ];

    pages.forEach(({ name, page, knownRules }) => {
        /**
         * Test Description: Opens the page and verifies that it breaks no critical accessibility rule.
         */
        it(`${name} has no critical problem`, TEST_TAG_ACCESSIBILITY, () => {
            page.open();
            page.verifyAccessibility({ knownRules });
        });
    });
});
