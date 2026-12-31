import peoplePage from '@pages/peoplePage/peoplePage';
import { TEST_TAG_ACCESSIBILITY } from '@utils/tags';

describe('Accessibility - Files', () => {
    /**
     * Test Description: critical and serious rules on the sortable table.
     */
    it('Sortable table has no critical or serious problem', TEST_TAG_ACCESSIBILITY, () => {
        peoplePage.open();
        peoplePage.verifyAccessibility();
    });
});
