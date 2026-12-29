import contactPage from '@pages/contactPage/contactPage';
import peoplePage from '@pages/peoplePage/peoplePage';
import recordsPage from '@pages/recordsPage/recordsPage';
import shopPage from '@pages/shopPage/shopPage';
import tasksPage from '@pages/tasksPage/tasksPage';
import { TEST_TAG_ACCESSIBILITY } from '@utils/tags';

describe('Accessibility', () => {
    const pages = [
        // Known problems of the site: language switcher label mismatch and checkbox lists nested inside lists.
        { name: 'Shop product list', page: shopPage, knownRules: ['label-content-name-mismatch', 'list'] },
        // Known problem of the site: language switcher label mismatch.
        { name: 'Shop contact form', page: contactPage, knownRules: ['label-content-name-mismatch'] },
        // Known problems of the site: unnamed search button, page size list, and home link, plus an image without text.
        { name: 'Records', page: recordsPage, knownRules: ['button-name', 'image-alt', 'link-name', 'select-name'] },
        { name: 'Sortable table', page: peoplePage },
        { name: 'Task list', page: tasksPage },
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
