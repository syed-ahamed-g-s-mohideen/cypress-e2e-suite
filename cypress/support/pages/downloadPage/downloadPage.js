import { SITES } from '@common/sites';

import selectors from './selectors';

/**
 * The page that lists uploaded files as download links.
 */
class DownloadPage {
    /**
     * Opens the page.
     */
    open() {
        cy.visit(`${SITES.files}/download`);
    }

    /**
     * Downloads a listed file and verifies its text.
     * @param {string} fileName - Its name.
     * @param {string} contents - Expected text.
     */
    verifyDownload(fileName, contents) {
        cy.contains(selectors.link, fileName).click();
        cy.readFile(`${Cypress.config('downloadsFolder')}/${fileName}`).should('equal', contents);
    }
}

export default new DownloadPage();
