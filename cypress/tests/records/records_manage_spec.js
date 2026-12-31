import recordsPage from '@pages/recordsPage/recordsPage';
import { uniqueName } from '@utils/data';
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';

describe('Records', () => {
    // The records the site starts with.
    const SEEDED = ['cierra@example.com', 'alden@example.com', 'kierra@example.com'];
    const ALL_FIELDS = ['firstName', 'lastName', 'email', 'age', 'salary', 'department'];

    let record;

    const refusedCases = [
        { description: 'every field is empty', values: {}, refused: ALL_FIELDS },
        { description: 'the email is not an email', values: { email: 'not-an-email' }, refused: ['email'], isComplete: true },
        { description: 'the age is not a number', values: { age: 'ab' }, refused: ['age'], isComplete: true },
        { description: 'the salary is not a number', values: { salary: 'ten' }, refused: ['salary'], isComplete: true },
        ...ALL_FIELDS.map((name) => ({ description: `only the ${name} is missing`, values: { [name]: '' }, refused: [name], isComplete: true })),
    ];

    const closeCases = [
        { description: 'the cross', proceed: 'close' },
        { description: 'the Escape key', proceed: 'escape' },
    ];

    /**
     * Prepares a new record and opens the list before each test.
     */
    beforeEach('Open the list with a new record ready', () => {
        record = {
            firstName: 'Sample',
            lastName: 'Person',
            email: `${uniqueName('person')}@example.com`,
            age: '40',
            salary: '5000',
            department: 'Testing',
        };
        recordsPage.open();
        recordsPage.checkRecordList({ count: SEEDED.length, listed: SEEDED });
    });

    /**
     * Test Description: Adds a record, changes it, then deletes it, verifying the list after each change.
     */
    it('Adds, edits and deletes a record', TEST_TAG_SMOKE, () => {
        // --- Step 1: Add ---
        recordsPage.addRecord(record);
        recordsPage.checkRecord(record);
        recordsPage.checkRecordList({ count: SEEDED.length + 1, listed: SEEDED });

        // --- Step 2: Edit two fields; the others stay ---
        const changes = { salary: '6500', department: 'Support' };
        recordsPage.editRecord(record.email, changes);
        recordsPage.checkRecord({ ...record, ...changes });
        recordsPage.checkRecordList({ count: SEEDED.length + 1 });

        // --- Step 3: Delete ---
        recordsPage.configureRecordList({ remove: [record.email] });
        recordsPage.checkRecordList({ count: SEEDED.length, listed: SEEDED, notListed: [record.email] });
    });

    /**
     * Test Description: Opens a record to edit and verifies that the form holds its values, then leaves without
     * saving a change.
     */
    it('Keeps a record when its edit is closed', TEST_TAG_REGRESSION, () => {
        recordsPage.addRecord(record);
        recordsPage.openRecordForm({ email: record.email });
        recordsPage.checkRecordForm({ isOpen: true, values: record });
        recordsPage.configureRecordForm({ department: 'Changed', proceed: 'close' });
        recordsPage.checkRecord(record);
        recordsPage.checkRecordList({ count: SEEDED.length + 1, notListed: ['Changed'] });
    });

    /**
     * Test Description: Searches for a new record and verifies that it is the one listed, then clears the search.
     */
    it('Finds a record by its email', TEST_TAG_REGRESSION, () => {
        recordsPage.addRecord(record);
        recordsPage.configureRecordList({ search: record.email });
        recordsPage.checkRecord(record);
        recordsPage.checkRecordList({ count: 1, notListed: SEEDED });

        recordsPage.configureRecordList({ search: '' });
        recordsPage.checkRecordList({ count: SEEDED.length + 1, listed: [...SEEDED, record.email] });
    });

    /**
     * Test Description: Searches by a department and by a word nothing holds.
     */
    it('Searches every column', TEST_TAG_REGRESSION, () => {
        recordsPage.configureRecordList({ search: 'Insurance' });
        recordsPage.checkRecordList({ count: 1, listed: [SEEDED[0]] });
        recordsPage.configureRecordList({ search: 'no-such-record' });
        recordsPage.checkRecordList({ count: 0, notListed: SEEDED });
    });

    /**
     * Test Description: Types more than the age and salary fields take and verifies what they keep.
     */
    it('Takes no more than two digits of age and ten of salary', TEST_TAG_REGRESSION, () => {
        recordsPage.openRecordForm();
        recordsPage.configureRecordForm({ age: '123', salary: '123456789012' });
        recordsPage.checkRecordForm({ values: { age: '12', salary: '1234567890' } });
    });

    closeCases.forEach(({ description, proceed }) => {
        /**
         * Test Description: Fills a new record and leaves the form without submitting it.
         */
        it(`Adds nothing when the form is closed with ${description}`, TEST_TAG_REGRESSION, () => {
            recordsPage.openRecordForm();
            recordsPage.configureRecordForm({ ...record, proceed });
            recordsPage.checkRecordForm({ isOpen: false });
            recordsPage.checkRecordList({ count: SEEDED.length, notListed: [record.email] });
        });
    });

    refusedCases.forEach(({ description, values, refused, isComplete = false }) => {
        /**
         * Test Description: Submits a wrong form and verifies that it stays open and marks only the wrong fields.
         */
        it(`Refuses a record when ${description}`, TEST_TAG_REGRESSION, () => {
            recordsPage.openRecordForm();
            recordsPage.configureRecordForm({ ...(isComplete ? { ...record, ...values } : values), proceed: 'submit' });
            recordsPage.checkRecordForm({ refused });
            recordsPage.checkRecordList({ count: SEEDED.length, notListed: [record.email] });
        });
    });
});
