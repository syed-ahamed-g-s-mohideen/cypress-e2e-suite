import recordsPage from '@pages/recordsPage/recordsPage';
import { TEST_TAG_ACCESSIBILITY } from '@utils/tags';

describe('Accessibility - Records', () => {
    // Known problems of the site: unnamed search button, page size list, and home link, plus an image without text.
    const KNOWN_RULES = ['button-name', 'image-alt', 'link-name', 'select-name'];

    /**
     * Test Description: Opens the records page and verifies that it breaks no critical or serious accessibility rule.
     */
    it('Records has no critical or serious problem', TEST_TAG_ACCESSIBILITY, () => {
        recordsPage.open();
        recordsPage.verifyAccessibility({ knownRules: KNOWN_RULES });
    });
});
