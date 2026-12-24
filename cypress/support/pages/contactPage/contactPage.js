import { SITES } from '@common/sites';
import { TIMEOUTS } from '@common/timeouts';
import accessibility from '@components/accessibility/accessibility';
import toaster from '@components/toaster/toaster';
import { attachComponent } from '@utils/attachComponent';

import selectors from './selectors';

/**
 * The shop's contact form.
 */
class ContactPage {
    constructor() {
        attachComponent(this, accessibility);
        attachComponent(this, toaster);
    }

    /**
     * Opens the form.
     */
    open() {
        cy.visit(`${SITES.shop}/contact`);
        cy.get(selectors.submit, { timeout: TIMEOUTS.pageReady }).should('be.visible');
    }

    /**
     * Answers the send request in the browser, so no message reaches the site.
     */
    stubSend() {
        cy.intercept('POST', '**/messages', (request) => request.reply({ statusCode: 200, body: { ...request.body, id: 'stubbed', status: 'NEW' } })).as('send');
    }

    /**
     * Fills the form. Fields left out stay empty.
     * @param {object} values - Field name to value.
     * @param {string} [values.subject] - Text of the subject option.
     */
    fill({ subject, ...values }) {
        Object.entries(values).forEach(([name, value]) => cy.get(selectors.field(name)).type(value));
        if (subject) cy.get(selectors.field('subject')).select(subject);
    }

    /**
     * Presses Send.
     */
    submit() {
        cy.get(selectors.submit).click();
    }

    /**
     * Verifies what was sent and the confirmation shown.
     * @param {object} body - Values the request must hold.
     */
    verifySent(body) {
        cy.wait('@send').its('request.body').should('include', body);
        this.verifyMessage('Thanks for your message! We will contact you shortly.');
    }

    /**
     * Verifies that the form asked the site to send nothing.
     */
    verifyNotSent() {
        cy.get('@send.all').should('have.length', 0);
    }

    /**
     * Verifies the errors shown, and that no other field has one.
     * @param {object<string, string>} errors - Field name to message.
     */
    verifyErrors(errors) {
        Object.entries(errors).forEach(([name, message]) => cy.get(selectors.error(name)).should('be.visible').and('contain.text', message));
        cy.get(selectors.anyError).should('have.length', Object.keys(errors).length);
    }
}

export default new ContactPage();
