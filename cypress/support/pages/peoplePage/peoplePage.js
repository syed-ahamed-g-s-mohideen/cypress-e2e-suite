import { SITES } from '@common/sites';
import accessibility from '@components/accessibility/accessibility';
import Table from '@components/table/table';
import { attachComponent } from '@utils/attachComponent';

import selectors from './selectors';

/**
 * A page with a table that sorts by its headers.
 */
class PeoplePage {
    constructor() {
        this.table = new Table(selectors.table);
        attachComponent(this, accessibility);
    }

    /**
     * Opens the page.
     */
    open() {
        cy.visit(`${SITES.files}/tables`);
    }
}

export default new PeoplePage();
