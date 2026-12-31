import { SITES } from '@common/sites';
import { requireExpectations } from '@utils/options';

import selectors from './selectors';

/**
 * The page that lists uploaded files as download links.
 */
class DownloadPage {
    /**
     * Opens the page and waits for its links.
     */
    open() {
        cy.visit(`${SITES.files}/download`);
        cy.get(selectors.link).should('have.length.at.least', 1);
    }

    /**
     * Downloads a listed file and verifies its text.
     * @param {object} expected - The file.
     * @param {string} expected.fileName - Its name.
     * @param {string} expected.contents - Its text.
     * @example
     * downloadPage.checkDownload({ fileName: 'sample.txt', contents: 'Sample text' });
     */
    checkDownload(expected) {
        requireExpectations(expected, ['fileName', 'contents']);
        const { fileName, contents } = expected;

        cy.contains(selectors.link, fileName).click();
        cy.readFile(`${Cypress.config('downloadsFolder')}/${fileName}`).should('equal', contents);
    }
}

export default new DownloadPage();
