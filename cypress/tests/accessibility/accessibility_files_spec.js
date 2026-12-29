import peoplePage from '@pages/peoplePage/peoplePage';
import { TEST_TAG_ACCESSIBILITY } from '@utils/tags';

describe('Accessibility - Files', () => {
    /**
     * Test Description: Opens the sortable table and verifies that it breaks no critical or serious accessibility rule.
     */
    it('Sortable table has no critical or serious problem', TEST_TAG_ACCESSIBILITY, () => {
        peoplePage.open();
        peoplePage.verifyAccessibility();
    });
});
