import tasksPage from '@pages/tasksPage/tasksPage';
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';

describe('Tasks', () => {
    const FIRST_TASK = 'Write the test plan';
    const SECOND_TASK = 'Review the results';

    const refusedCases = [
        { description: 'the title is empty', title: '', error: 'Enter a task.' },
        { description: 'the title is only spaces', title: '    ', error: 'Enter a task.' },
        { description: 'the title is too long', title: 'a'.repeat(41), error: 'Use 40 characters or fewer.' },
        { description: 'the task is already listed', title: FIRST_TASK.toUpperCase(), error: 'This task is already in the list.' },
        {
            description: 'the task is listed but with spaces around it',
            title: `  ${FIRST_TASK}  `,
            error: 'This task is already in the list.',
        },
    ];

    const acceptedCases = [
        { description: 'is exactly 40 characters long', title: 'b'.repeat(40), listed: 'b'.repeat(40) },
        { description: 'has spaces around it', title: '   Pack the bags   ', listed: 'Pack the bags' },
        {
            description: 'holds markup, which is shown as text',
            title: '<b>bold</b> & <i>',
            listed: '<b>bold</b> & <i>',
        },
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
        tasksPage.checkTaskList({ titles: [], openCount: 0, totalCount: 0, filter: 'all' });
    });

    /**
     * Test Description: Adds two tasks, completes one and deletes the other, verifying the list and the count after each change.
     */
    it('Adds, completes and deletes tasks', TEST_TAG_SMOKE, () => {
        // --- Step 1: Add two tasks ---
        tasksPage.configureTaskList({
            add: [{ title: FIRST_TASK, priority: 'High' }, { title: SECOND_TASK }],
        });
        tasksPage.checkTaskList({
            titles: [FIRST_TASK, SECOND_TASK],
            tasks: [
                { title: FIRST_TASK, priority: 'High', isDone: false },
                { title: SECOND_TASK, priority: 'Normal', isDone: false },
            ],
            openCount: 2,
            totalCount: 2,
        });

        // --- Step 2: Complete the first task ---
        tasksPage.configureTaskList({ done: { [FIRST_TASK]: true } });
        tasksPage.checkTaskList({
            tasks: [{ title: FIRST_TASK, isDone: true }, { title: SECOND_TASK, isDone: false }],
            openCount: 1,
            totalCount: 2,
        });

        // --- Step 3: Delete the second task ---
        tasksPage.configureTaskList({ remove: [SECOND_TASK] });
        tasksPage.checkTaskList({ titles: [FIRST_TASK], openCount: 0, totalCount: 1 });
    });

    /**
     * Test Description: Unticks a done task and verifies that it counts as open again.
     */
    it('Opens a done task again', TEST_TAG_REGRESSION, () => {
        tasksPage.configureTaskList({ add: [{ title: FIRST_TASK }], done: { [FIRST_TASK]: true } });
        tasksPage.checkTaskList({ openCount: 0, totalCount: 1 });

        tasksPage.configureTaskList({ done: { [FIRST_TASK]: false } });
        tasksPage.checkTaskList({ tasks: [{ title: FIRST_TASK, isDone: false }], openCount: 1, totalCount: 1 });
    });

    /**
     * Test Description: Adds a task with the Enter key.
     */
    it('Adds a task with the Enter key', TEST_TAG_REGRESSION, () => {
        tasksPage.configureTaskList({ add: [{ title: FIRST_TASK, priority: 'Low', submitWith: 'enter' }] });
        tasksPage.checkTaskList({ titles: [FIRST_TASK], tasks: [{ title: FIRST_TASK, priority: 'Low' }] });
    });

    /**
     * Test Description: Ticks a task with the keyboard and deletes a task, verifying that focus stays on the list.
     */
    it('Keeps keyboard focus on the list after toggling or deleting', TEST_TAG_REGRESSION, () => {
        tasksPage.configureTaskList({
            add: [{ title: FIRST_TASK }, { title: SECOND_TASK }],
            done: { [FIRST_TASK]: true },
            using: 'keyboard',
        });
        tasksPage.checkTaskList({ tasks: [{ title: FIRST_TASK, isDone: true }], focusedTask: FIRST_TASK });

        tasksPage.configureTaskList({ remove: [FIRST_TASK] });
        tasksPage.checkTaskList({ titles: [SECOND_TASK], focusedTask: SECOND_TASK });
    });

    /**
     * Test Description: Ticks a task that then leaves the filtered list, and deletes the last one. The focus stays on the page.
     */
    it('Moves keyboard focus on when a task leaves the list', TEST_TAG_REGRESSION, () => {
        tasksPage.configureTaskList({
            filter: 'open',
            add: [{ title: FIRST_TASK }, { title: SECOND_TASK }],
            done: { [FIRST_TASK]: true },
            using: 'keyboard',
        });
        tasksPage.checkTaskList({ titles: [SECOND_TASK], focusedTask: SECOND_TASK });

        tasksPage.configureTaskList({ remove: [SECOND_TASK], using: 'keyboard' });
        tasksPage.checkTaskList({ titles: [] });
        tasksPage.checkNewTask({ isTitleFocused: true });
    });

    /**
     * Test Description: Filters the list by open and done tasks and verifies which task each filter shows.
     */
    it('Filters open and done tasks', TEST_TAG_REGRESSION, () => {
        // --- Step 1: Add one open task and one done task ---
        tasksPage.configureTaskList({
            add: [{ title: FIRST_TASK }, { title: SECOND_TASK }],
            done: { [SECOND_TASK]: true },
        });

        // --- Step 2: Verify each filter; the count is of all tasks under every filter ---
        tasksPage.configureTaskList({ filter: 'open' });
        tasksPage.checkTaskList({ titles: [FIRST_TASK], openCount: 1, totalCount: 2 });
        tasksPage.configureTaskList({ filter: 'done' });
        tasksPage.checkTaskList({ titles: [SECOND_TASK], openCount: 1, totalCount: 2 });
        tasksPage.configureTaskList({ filter: 'all' });
        tasksPage.checkTaskList({ titles: [FIRST_TASK, SECOND_TASK] });
    });

    /**
     * Test Description: Adds a task while only done tasks are shown. It is counted, and listed under the other filters.
     */
    it('Adds a task that the filter in use hides', TEST_TAG_REGRESSION, () => {
        tasksPage.configureTaskList({ filter: 'done', add: [{ title: FIRST_TASK }] });
        tasksPage.checkTaskList({ titles: [], openCount: 1, totalCount: 1, filter: 'done' });

        tasksPage.configureTaskList({ filter: 'all' });
        tasksPage.checkTaskList({ titles: [FIRST_TASK] });
    });

    /**
     * Test Description: Opens the page again and verifies that the tasks, their state and priority were saved, and
     * that the filter was not.
     */
    it('Keeps tasks after the page is opened again', TEST_TAG_REGRESSION, () => {
        tasksPage.configureTaskList({
            add: [{ title: FIRST_TASK, priority: 'High' }, { title: SECOND_TASK }],
            done: { [FIRST_TASK]: true },
            remove: [SECOND_TASK],
        });
        tasksPage.configureTaskList({ filter: 'done' });
        tasksPage.open();
        tasksPage.checkTaskList({
            titles: [FIRST_TASK],
            tasks: [{ title: FIRST_TASK, priority: 'High', isDone: true }],
            openCount: 0,
            totalCount: 1,
            filter: 'all',
        });
    });

    damagedCases.forEach(({ description, savedData, expected }) => {
        /**
         * Test Description: Opens the page with damaged saved data and verifies that only valid entries are kept and the list still works.
         */
        it(`Opens cleanly when the saved data ${description}`, TEST_TAG_REGRESSION, () => {
            tasksPage.open({ savedData });
            tasksPage.checkTaskList({ titles: expected });
            tasksPage.configureTaskList({ add: [{ title: FIRST_TASK }] });
            tasksPage.checkTaskList({ titles: [...expected, FIRST_TASK] });
        });
    });

    acceptedCases.forEach(({ description, title, listed }) => {
        /**
         * Test Description: Adds a task whose title is at an edge of what is allowed and verifies what is listed.
         */
        it(`Accepts a title that ${description}`, TEST_TAG_REGRESSION, () => {
            tasksPage.configureTaskList({ add: [{ title }] });
            tasksPage.checkTaskList({ titles: [listed], openCount: 1, totalCount: 1 });
        });
    });

    refusedCases.forEach(({ description, title, error }) => {
        /**
         * Test Description: Tries to add a wrong task and verifies the message, that the list did not change and that
         * the form keeps what was typed. The next good task clears the message.
         */
        it(`Refuses a task when ${description}`, TEST_TAG_REGRESSION, () => {
            tasksPage.configureTaskList({ add: [{ title: FIRST_TASK }] });
            tasksPage.configureNewTask({ title, priority: 'High' });
            tasksPage.checkNewTask({ title, priority: 'High', error });
            tasksPage.checkTaskList({ titles: [FIRST_TASK], openCount: 1, totalCount: 1 });

            tasksPage.configureTaskList({ add: [{ title: SECOND_TASK }] });
            tasksPage.checkTaskList({ titles: [FIRST_TASK, SECOND_TASK] });
        });
    });
});
