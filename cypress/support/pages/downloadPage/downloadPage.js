import { SITES } from '@common/sites';
import { requireExpectations } from '@utils/options';

import selectors from './selectors';

/**
 * Page of download links.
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
     * Downloads a file and verifies it.
     * @param {object} expected - File.
     * @param {string} expected.fileName - Name.
     * @param {string} expected.contents - Text.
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
