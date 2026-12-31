import tasksPage from '@pages/tasksPage/tasksPage';
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';

describe('Tasks', () => {
    const FIRST_TASK = 'Write the test plan';
    const SECOND_TASK = 'Review the results';

    const refusedCases = [
        { description: 'the title is empty', title: '', error: 'Enter a task.' },
        { description: 'the title is too long', title: 'a'.repeat(41), error: 'Use 40 characters or fewer.' },
        { description: 'the task is already listed', title: FIRST_TASK.toUpperCase(), error: 'This task is already in the list.' },
    ];

    const damagedCases = [
        { description: 'is not JSON', savedData: '{not json', expected: [] },
        { description: 'is not a list', savedData: '{}', expected: [] },
        { description: 'holds null', savedData: '[null]', expected: [] },
        { description: 'holds an empty entry', savedData: '[{}]', expected: [] },
        {
            description: 'mixes damaged and valid entries',
            savedData: JSON.stringify([
                null,
                {},
                { id: '1', title: 123, done: false },
                { id: '2', title: 'Bad done', done: 'no' },
                { id: '3', title: 'Keep me', priority: 'Low', done: false },
            ]),
            expected: ['Keep me'],
        },
    ];

    /**
     * Opens an empty list before each test.
     */
    beforeEach('Open the task list', () => {
        tasksPage.open();
        tasksPage.verifyNoTasks();
    });

    /**
     * Test Description: Adds two tasks, completes one and deletes the other, verifying the list and the count after each change.
     */
    it('Adds, completes and deletes tasks', TEST_TAG_SMOKE, () => {
        // --- Step 1: Add two tasks ---
        tasksPage.addTask(FIRST_TASK, { priority: 'High' });
        tasksPage.addTask(SECOND_TASK);
        tasksPage.verifyTasks([FIRST_TASK, SECOND_TASK]);
        tasksPage.verifyPriority(FIRST_TASK, 'High');
        tasksPage.verifyPriority(SECOND_TASK, 'Normal');
        tasksPage.verifyCount(2, 2);

        // --- Step 2: Complete the first task ---
        tasksPage.toggleTask(FIRST_TASK);
        tasksPage.verifyDone(FIRST_TASK, true);
        tasksPage.verifyDone(SECOND_TASK, false);
        tasksPage.verifyCount(1, 2);

        // --- Step 3: Delete the second task ---
        tasksPage.deleteTask(SECOND_TASK);
        tasksPage.verifyTasks([FIRST_TASK]);
        tasksPage.verifyCount(0, 1);
    });

    /**
     * Test Description: Ticks a task with the keyboard and deletes a task, verifying that focus stays on the list.
     */
    it('Keeps keyboard focus on the list after toggling or deleting', TEST_TAG_REGRESSION, () => {
        tasksPage.addTask(FIRST_TASK);
        tasksPage.addTask(SECOND_TASK);

        tasksPage.toggleTaskWithKeyboard(FIRST_TASK);
        tasksPage.verifyDone(FIRST_TASK, true);
        tasksPage.verifyCheckboxFocused(FIRST_TASK);

        tasksPage.deleteTask(FIRST_TASK);
        tasksPage.verifyTasks([SECOND_TASK]);
        tasksPage.verifyCheckboxFocused(SECOND_TASK);
    });

    /**
     * Test Description: Ticks a task that then leaves the filtered list, and deletes the last one. The focus stays on the page.
     */
    it('Moves keyboard focus on when a task leaves the list', TEST_TAG_REGRESSION, () => {
        tasksPage.addTask(FIRST_TASK);
        tasksPage.addTask(SECOND_TASK);
        tasksPage.filterBy('open');

        tasksPage.toggleTaskWithKeyboard(FIRST_TASK);
        tasksPage.verifyTasks([SECOND_TASK]);
        tasksPage.verifyCheckboxFocused(SECOND_TASK);

        tasksPage.deleteTask(SECOND_TASK);
        tasksPage.verifyNoTasks();
        tasksPage.verifyTitleFocused();
    });

    /**
     * Test Description: Filters the list by open and done tasks and verifies which task each filter shows.
     */
    it('Filters open and done tasks', TEST_TAG_REGRESSION, () => {
        // --- Step 1: Add one open task and one done task ---
        tasksPage.addTask(FIRST_TASK);
        tasksPage.addTask(SECOND_TASK);
        tasksPage.toggleTask(SECOND_TASK);

        // --- Step 2: Verify each filter ---
        tasksPage.filterBy('open');
        tasksPage.verifyTasks([FIRST_TASK]);
        tasksPage.filterBy('done');
        tasksPage.verifyTasks([SECOND_TASK]);
        tasksPage.filterBy('all');
        tasksPage.verifyTasks([FIRST_TASK, SECOND_TASK]);
    });

    /**
     * Test Description: Opens the page again and verifies that the task and its state were saved.
     */
    it('Keeps tasks after the page is opened again', TEST_TAG_REGRESSION, () => {
        tasksPage.addTask(FIRST_TASK);
        tasksPage.toggleTask(FIRST_TASK);
        tasksPage.verifyDone(FIRST_TASK, true);
        tasksPage.open();
        tasksPage.verifyTasks([FIRST_TASK]);
        tasksPage.verifyDone(FIRST_TASK, true);
    });

    damagedCases.forEach(({ description, savedData, expected }) => {
        /**
         * Test Description: Opens the page with damaged saved data and verifies that only valid entries are kept and the list still works.
         */
        it(`Opens cleanly when the saved data ${description}`, TEST_TAG_REGRESSION, () => {
            tasksPage.open({ savedData });
            if (expected.length) tasksPage.verifyTasks(expected);
            else tasksPage.verifyNoTasks();
            tasksPage.addTask(FIRST_TASK);
            tasksPage.verifyTasks([...expected, FIRST_TASK]);
        });
    });

    refusedCases.forEach(({ description, title, error }) => {
        /**
         * Test Description: Tries to add a wrong task and verifies the message and that the list did not change.
         */
        it(`Refuses a task when ${description}`, TEST_TAG_REGRESSION, () => {
            tasksPage.addTask(FIRST_TASK);
            tasksPage.addTask(title);
            tasksPage.verifyError(error);
            tasksPage.verifyTasks([FIRST_TASK]);
        });
    });
});
