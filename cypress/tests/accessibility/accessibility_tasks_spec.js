import tasksPage from '@pages/tasksPage/tasksPage';
import { TEST_TAG_ACCESSIBILITY } from '@utils/tags';

describe('Accessibility - Tasks', () => {
    /**
     * Test Description: Opens the task list and verifies that it breaks no critical or serious accessibility rule.
     */
    it('Task list has no critical or serious problem', TEST_TAG_ACCESSIBILITY, () => {
        tasksPage.open();
        tasksPage.verifyAccessibility();
    });
});
