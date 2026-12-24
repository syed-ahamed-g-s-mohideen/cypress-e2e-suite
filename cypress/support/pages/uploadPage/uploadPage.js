import { SITES } from '@common/sites';

import selectors from './selectors';

/**
 * The page that takes one file.
 */
class UploadPage {
    /**
     * Opens the page.
     */
    open() {
        cy.visit(`${SITES.files}/upload`);
    }

    /**
     * Uploads a text file made in memory.
     * @param {string} fileName - Its name.
     * @param {string} contents - Its text.
     */
    upload(fileName, contents) {
        cy.get(selectors.file).selectFile({ contents: Cypress.Buffer.from(contents), fileName, mimeType: 'text/plain' });
        cy.get(selectors.submit).click();
    }

    /**
     * Verifies the site confirms the file.
     * @param {string} fileName - Its name.
     */
    verifyUploaded(fileName) {
        cy.get(selectors.heading).should('have.text', 'File Uploaded!');
        cy.get(selectors.uploaded).should('contain.text', fileName);
    }
}

export default new UploadPage();
