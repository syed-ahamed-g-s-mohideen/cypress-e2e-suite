import tasksPage from '@pages/tasksPage/tasksPage';
import { TEST_TAG_ACCESSIBILITY } from '@utils/tags';

describe('Accessibility - Tasks', () => {
    /**
     * Test Description: scans the empty list.
     */
    it('Empty task list has no critical or serious problem', TEST_TAG_ACCESSIBILITY, () => {
        tasksPage.open();
        tasksPage.checkTaskList({ titles: [] });
        tasksPage.verifyAccessibility();
    });

    /**
     * Test Description: scans tasks, then an error message.
     */
    it('Task list with tasks and an error has no critical or serious problem', TEST_TAG_ACCESSIBILITY, () => {
        tasksPage.open();
        tasksPage.configureTaskList({
            add: [{ title: 'Buy milk', priority: 'High' }, { title: 'Call the bank' }],
            done: { 'Call the bank': true },
        });
        tasksPage.checkTaskList({ tasks: [{ title: 'Call the bank', isDone: true }] });
        tasksPage.verifyAccessibility();

        tasksPage.configureNewTask({ title: '' });
        tasksPage.checkNewTask({ error: 'Enter a task.' });
        tasksPage.verifyAccessibility();
    });
});
