import tasksPage from '@pages/tasksPage/tasksPage';
import { TEST_TAG_ACCESSIBILITY } from '@utils/tags';

describe('Accessibility - Tasks', () => {
    /**
     * Test Description: Scans the empty task list for critical and serious accessibility problems.
     */
    it('Empty task list has no critical or serious problem', TEST_TAG_ACCESSIBILITY, () => {
        tasksPage.open();
        tasksPage.checkTaskList({ titles: [] });
        tasksPage.verifyAccessibility();
    });

    /**
     * Test Description: Scans a list with an open task and a done one, then the same page with an error message on it.
     */
    it('Task list with tasks and an error has no critical or serious problem', TEST_TAG_ACCESSIBILITY, () => {
        tasksPage.open();
        tasksPage.addTask({ title: 'Buy milk', priority: 'High' });
        tasksPage.addTask({ title: 'Call the bank' });
        tasksPage.configureTaskList({ done: { 'Call the bank': true } });
        tasksPage.checkTaskList({ tasks: [{ title: 'Call the bank', isDone: true }] });
        tasksPage.verifyAccessibility();

        tasksPage.configureNewTask({ title: '' });
        tasksPage.checkNewTask({ error: 'Enter a task.' });
        tasksPage.verifyAccessibility();
    });
});
