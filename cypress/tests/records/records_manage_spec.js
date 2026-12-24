import recordsPage from '@pages/recordsPage/recordsPage';
import { uniqueName } from '@utils/data';
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';

describe('Records', () => {
    let record;

    const refusedCases = [
        { description: 'every field is empty', values: {}, refused: ['firstName', 'lastName', 'userEmail', 'age', 'salary', 'department'] },
        { description: 'the email is not an email', values: { userEmail: 'not-an-email' }, refused: ['userEmail'], isComplete: true },
        { description: 'the age is not a number', values: { age: 'ab' }, refused: ['age'], isComplete: true },
    ];

    /**
     * Prepares a new record and opens the list before each test.
     */
    beforeEach('Open the list with a new record ready', () => {
        record = {
            firstName: 'Sample',
            lastName: 'Person',
            userEmail: `${uniqueName('person')}@example.com`,
            age: '40',
            salary: '5000',
            department: 'Testing',
        };
        recordsPage.open();
    });

    /**
     * Test Description: Adds a record, changes it, then deletes it, verifying the list after each change.
     */
    it('Adds, edits and deletes a record', TEST_TAG_SMOKE, () => {
        // --- Step 1: Add ---
        recordsPage.add(record);
        recordsPage.verifyRecord(record);

        // --- Step 2: Edit two fields; the others stay ---
        const changes = { salary: '6500', department: 'Support' };
        recordsPage.edit(record.userEmail, changes);
        recordsPage.verifyRecord({ ...record, ...changes });

        // --- Step 3: Delete ---
        recordsPage.delete(record.userEmail);
        recordsPage.verifyNotListed(record.userEmail);
    });

    /**
     * Test Description: Searches for a new record and verifies that it is the one listed.
     */
    it('Finds a record by its email', TEST_TAG_REGRESSION, () => {
        recordsPage.verifyListed('alden@example.com');
        recordsPage.add(record);
        recordsPage.search(record.userEmail);
        recordsPage.verifyRecord(record);
        recordsPage.verifyNotListed('alden@example.com');
    });

    refusedCases.forEach(({ description, values, refused, isComplete = false }) => {
        /**
         * Test Description: Submits a wrong form and verifies that it stays open and marks only the wrong fields.
         */
        it(`Refuses a record when ${description}`, TEST_TAG_REGRESSION, () => {
            recordsPage.openForm();
            recordsPage.fillForm(isComplete ? { ...record, ...values } : values);
            recordsPage.submitForm();
            recordsPage.verifyRefusedFields(refused);
            recordsPage.verifyNotListed(record.userEmail);
        });
    });
});
