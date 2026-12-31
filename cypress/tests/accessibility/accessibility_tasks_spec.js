import tasksPage from '@pages/tasksPage/tasksPage';
import { TEST_TAG_ACCESSIBILITY } from '@utils/tags';

describe('Accessibility - Tasks', () => {
    /**
     * Test Description: Scans the empty task list for critical and serious accessibility problems.
     */
    it('Empty task list has no critical or serious problem', TEST_TAG_ACCESSIBILITY, () => {
        tasksPage.open();
        tasksPage.verifyNoTasks();
        tasksPage.verifyAccessibility();
    });

    /**
     * Test Description: Scans a list with an open task and a done one, then the same page with an error message on it.
     */
    it('Task list with tasks and an error has no critical or serious problem', TEST_TAG_ACCESSIBILITY, () => {
        tasksPage.open();
        tasksPage.addTask('Buy milk', { priority: 'High' });
        tasksPage.addTask('Call the bank');
        tasksPage.toggleTask('Call the bank');
        tasksPage.verifyDone('Call the bank', true);
        tasksPage.verifyAccessibility();

        tasksPage.addTask('');
        tasksPage.verifyError('Enter a task.');
        tasksPage.verifyAccessibility();
    });
});
