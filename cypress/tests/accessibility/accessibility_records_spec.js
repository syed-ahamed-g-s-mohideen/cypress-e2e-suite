import recordsPage from '@pages/recordsPage/recordsPage';
import { TEST_TAG_ACCESSIBILITY } from '@utils/tags';

describe('Accessibility - Records', () => {
    // Site's known problems: unnamed button, select and link, and an image without alt text.
    const KNOWN_RULES = ['button-name', 'image-alt', 'link-name', 'select-name'];

    /**
     * Test Description: critical and serious rules on the records page.
     */
    it('Records has no critical or serious problem', TEST_TAG_ACCESSIBILITY, () => {
        recordsPage.open();
        recordsPage.verifyAccessibility({ knownRules: KNOWN_RULES });
    });
});
