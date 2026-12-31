import { SITES } from '@common/sites';
import { requireExpectations, requireKeys } from '@utils/options';

import selectors from './selectors';

/**
 * The page that takes one file.
 */
class UploadPage {
    /**
     * Opens the page and waits for its form.
     */
    open() {
        cy.visit(`${SITES.files}/upload`);
        cy.get(selectors.heading).should('have.text', 'File Uploader');
    }

    /**
     * Picks a text file made in memory, then sends it unless told not to.
     * @param {object} config - The file.
     * @param {string} config.fileName - Its name.
     * @param {string} config.contents - Its text.
     * @param {boolean} [config.submit] - False to pick the file and leave it unsent.
     * @example
     * uploadPage.configureUpload({ fileName: 'sample.txt', contents: 'Sample text' });
     */
    configureUpload(config) {
        requireKeys(config, ['fileName', 'contents', 'submit']);
        const { fileName, contents, submit = true } = config;

        cy.get(selectors.file).selectFile({ contents: Cypress.Buffer.from(contents), fileName, mimeType: 'text/plain' });
        cy.get(selectors.file).should(($input) => expect($input[0].files[0]?.name).to.equal(fileName));
        if (submit) cy.get(selectors.submit).click();
    }

    /**
     * Verifies what the page says about the file.
     * @param {object} expected - What the page must show.
     * @param {string|boolean} [expected.uploaded] - Name of the file the site confirms, or false when it must not
     * confirm any.
     * @example
     * uploadPage.checkUpload({ uploaded: false });
     */
    checkUpload(expected) {
        requireExpectations(expected, ['uploaded']);
        const { uploaded } = expected;

        if (uploaded === false) {
            cy.get(selectors.heading).should('have.text', 'File Uploader');
            cy.get(selectors.uploaded).should('not.exist');
            return;
        }
        cy.get(selectors.heading).should('have.text', 'File Uploaded!');
        cy.get(selectors.uploaded).should('contain.text', uploaded);
    }
}

export default new UploadPage();
