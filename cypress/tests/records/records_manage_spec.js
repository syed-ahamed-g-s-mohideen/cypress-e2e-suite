import recordsPage from '@pages/recordsPage/recordsPage';
import { uniqueName } from '@utils/data';
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';

describe('Records', () => {
    // The site's starting records.
    const SEEDED = ['cierra@example.com', 'alden@example.com', 'kierra@example.com'];
    const ALL_FIELDS = ['firstName', 'lastName', 'email', 'age', 'salary', 'department'];

    let record;

    const refusedCases = [
        { description: 'every field is empty', values: {}, refused: ALL_FIELDS },
        {
            description: 'the email is not an email',
            values: { email: 'not-an-email' },
            refused: ['email'],
            isComplete: true,
        },
        { description: 'the age is not a number', values: { age: 'ab' }, refused: ['age'], isComplete: true },
        { description: 'the salary is not a number', values: { salary: 'ten' }, refused: ['salary'], isComplete: true },
        ...ALL_FIELDS.map((name) => ({
            description: `only the ${name} is missing`,
            values: { [name]: '' },
            refused: [name],
            isComplete: true,
        })),
    ];

    const closeCases = [
        { description: 'the cross', proceed: 'close' },
        { description: 'the Escape key', proceed: 'escape' },
    ];

    /**
     * Opens the list with a new record ready.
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
     * Test Description: the list after each change.
     */
    it('Adds, edits and deletes a record', TEST_TAG_SMOKE, () => {
        recordsPage.addRecord(record);
        recordsPage.checkRecordList({ records: [record], count: SEEDED.length + 1, listed: SEEDED });

        const changes = { salary: '6500', department: 'Support' };
        recordsPage.editRecord(record.email, changes);
        recordsPage.checkRecordList({ records: [{ ...record, ...changes }], count: SEEDED.length + 1 });

        recordsPage.configureRecordList({ remove: [record.email] });
        recordsPage.checkRecordList({ count: SEEDED.length, listed: SEEDED, notListed: [record.email] });
    });

    /**
     * Test Description: the form holds the values and closing keeps them.
     */
    it('Keeps a record when its edit is closed', TEST_TAG_REGRESSION, () => {
        recordsPage.addRecord(record);
        recordsPage.configureRecordForm({ openFor: record.email });
        recordsPage.checkRecordForm({ isOpen: true, values: record });
        recordsPage.configureRecordForm({ department: 'Changed', proceed: 'close' });
        recordsPage.checkRecordList({ records: [record], count: SEEDED.length + 1, notListed: ['Changed'] });
    });

    /**
     * Test Description: search, then clear.
     */
    it('Finds a record by its email', TEST_TAG_REGRESSION, () => {
        recordsPage.addRecord(record);
        recordsPage.configureRecordList({ search: record.email });
        recordsPage.checkRecordList({ records: [record], count: 1, notListed: SEEDED });

        recordsPage.configureRecordList({ search: '' });
        recordsPage.checkRecordList({ count: SEEDED.length + 1, listed: [...SEEDED, record.email] });
    });

    /**
     * Test Description: a department, then a word nothing holds.
     */
    it('Searches every column', TEST_TAG_REGRESSION, () => {
        recordsPage.configureRecordList({ search: 'Insurance' });
        recordsPage.checkRecordList({ count: 1, listed: [SEEDED[0]] });
        recordsPage.configureRecordList({ search: 'no-such-record' });
        recordsPage.checkRecordList({ count: 0, notListed: SEEDED });
    });

    /**
     * Test Description: length limits of age and salary.
     */
    it('Takes no more than two digits of age and ten of salary', TEST_TAG_REGRESSION, () => {
        recordsPage.configureRecordForm({ openFor: 'new', age: '123', salary: '123456789012' });
        recordsPage.checkRecordForm({ values: { age: '12', salary: '1234567890' } });
    });

    closeCases.forEach(({ description, proceed }) => {
        /**
         * Test Description: leaving a filled form adds nothing.
         */
        it(`Adds nothing when the form is closed with ${description}`, TEST_TAG_REGRESSION, () => {
            recordsPage.configureRecordForm({ openFor: 'new', ...record, proceed });
            recordsPage.checkRecordForm({ isOpen: false });
            recordsPage.checkRecordList({ count: SEEDED.length, notListed: [record.email] });
        });
    });

    refusedCases.forEach(({ description, values, refused, isComplete = false }) => {
        /**
         * Test Description: only the wrong fields are marked.
         */
        it(`Refuses a record when ${description}`, TEST_TAG_REGRESSION, () => {
            const fields = isComplete ? { ...record, ...values } : values;

            recordsPage.configureRecordForm({ openFor: 'new', ...fields, proceed: 'submit' });
            recordsPage.checkRecordForm({ refused });
            recordsPage.checkRecordList({ count: SEEDED.length, notListed: [record.email] });
        });
    });
});
