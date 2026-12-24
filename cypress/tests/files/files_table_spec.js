import peoplePage from '@pages/peoplePage/peoplePage';
import { TEST_TAG_REGRESSION } from '@utils/tags';

describe('Files: sortable table', () => {
    const sortCases = [
        { column: 'Last Name', rising: ['Bach', 'Conway', 'Doe', 'Smith'] },
        { column: 'Due', rising: ['$50.00', '$50.00', '$51.00', '$100.00'] },
    ];

    sortCases.forEach(({ column, rising }) => {
        /**
         * Test Description: Clicks a header twice and verifies the order rises, then falls.
         */
        it(`Sorts by ${column} both ways`, TEST_TAG_REGRESSION, () => {
            peoplePage.open();
            peoplePage.table.sortBy(column);
            peoplePage.table.verifyColumn(column, rising);
            peoplePage.table.sortBy(column);
            peoplePage.table.verifyColumn(column, [...rising].reverse());
        });
    });
});
