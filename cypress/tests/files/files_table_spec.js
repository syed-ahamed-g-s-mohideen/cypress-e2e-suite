import peoplePage from '@pages/peoplePage/peoplePage';
import { TEST_TAG_REGRESSION } from '@utils/tags';

describe('Files: sortable table', () => {
    // A whole row shows that sorting moves rows, not cells.
    const SMITH = ['Smith', 'John', 'jsmith@gmail.com', '$50.00'];

    const sortCases = [
        { column: 'Last Name', rising: ['Bach', 'Conway', 'Doe', 'Smith'] },
        { column: 'First Name', rising: ['Frank', 'Jason', 'John', 'Tim'] },
        {
            column: 'Email',
            rising: ['fbach@yahoo.com', 'jdoe@hotmail.com', 'jsmith@gmail.com', 'tconway@earthlink.net'],
        },
        { column: 'Due', rising: ['$50.00', '$50.00', '$51.00', '$100.00'] },
    ];

    sortCases.forEach(({ column, rising }) => {
        /**
         * Test Description: both directions, with rows kept whole.
         */
        it(`Sorts by ${column} both ways`, TEST_TAG_REGRESSION, () => {
            peoplePage.open();
            peoplePage.table.configureSort({ column });
            peoplePage.table.checkTable({ columns: { [column]: rising }, rows: [SMITH] });
            peoplePage.table.configureSort({ column, direction: 'descending' });
            peoplePage.table.checkTable({ columns: { [column]: [...rising].reverse() }, rows: [SMITH] });
        });
    });

    /**
     * Test Description: descending first, then ascending.
     */
    it('Sorts descending first and ascending again', TEST_TAG_REGRESSION, () => {
        peoplePage.open();
        peoplePage.table.configureSort({ column: 'Due', direction: 'descending' });
        peoplePage.table.checkTable({ columns: { Due: ['$100.00', '$51.00', '$50.00', '$50.00'] } });
        peoplePage.table.configureSort({ column: 'Due' });
        peoplePage.table.checkTable({ columns: { Due: ['$50.00', '$50.00', '$51.00', '$100.00'] } });
    });
});
