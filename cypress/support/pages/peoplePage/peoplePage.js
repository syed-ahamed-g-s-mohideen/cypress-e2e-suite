import { SITES } from '@common/sites';
import accessibility from '@components/accessibility/accessibility';
import Table from '@components/table/table';
import { attachComponent } from '@utils/attachComponent';

import selectors from './selectors';

/**
 * Page with sortable tables.
 */
class PeoplePage {
    /**
     * Adds the table and accessibility check.
     */
    constructor() {
        this.table = new Table(selectors.table);
        attachComponent(this, accessibility);
    }

    /**
     * Opens the page and waits for the table.
     */
    open() {
        cy.visit(`${SITES.files}/tables`);
        cy.get(selectors.table).should('be.visible');
    }
}

export default new PeoplePage();
