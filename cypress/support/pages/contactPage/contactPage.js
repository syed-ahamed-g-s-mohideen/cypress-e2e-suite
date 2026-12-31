import { SITES } from '@common/sites';
import { TIMEOUTS } from '@common/timeouts';
import accessibility from '@components/accessibility/accessibility';
import toaster from '@components/toaster/toaster';
import { attachComponent } from '@utils/attachComponent';
import { requireExpectations, requireKeys } from '@utils/options';

import selectors from './selectors';

// The typed fields of the form, in order, and the name the site gives each.
const TEXT_FIELDS = { firstName: 'first-name', lastName: 'last-name', email: 'email', message: 'message' };
const FIELD_NAMES = { ...TEXT_FIELDS, subject: 'subject' };

/**
 * The shop's contact form.
 */
class ContactPage {
    /**
     * Takes on the accessibility and toaster checks.
     */
    constructor() {
        attachComponent(this, accessibility);
        attachComponent(this, toaster);
    }

    /**
     * Opens the form and waits until it checks what a visitor must fill in.
     * @param {object} [options] - How to open it.
     * @param {boolean} [options.stubSend] - True to answer the send request in the browser, so no message reaches
     * the site.
     */
    open({ stubSend = false } = {}) {
        if (stubSend) this.#stubSend();
        cy.visit(`${SITES.shop}/contact`);
        cy.get(selectors.submit, { timeout: TIMEOUTS.pageReady }).should('be.visible');
        // The site makes the names required only once it knows that nobody is signed in. Until then it sends without.
        cy.get(selectors.field(FIELD_NAMES.firstName)).should('have.class', 'ng-invalid');
    }

    /**
     * Fills the form, then presses Send when asked to.
     * @param {object} config - What to fill. A field left out is left alone.
     * @param {string} [config.firstName] - First name. An empty one empties the box.
     * @param {string} [config.lastName] - Last name.
     * @param {string} [config.email] - Email.
     * @param {string} [config.subject] - Text of the subject option.
     * @param {string} [config.message] - Message.
     * @param {boolean} [config.submit] - True to press Send.
     * @example
     * contactPage.configureContactForm({ email: 'not-an-email', submit: true });
     */
    configureContactForm(config) {
        requireKeys(config, [...Object.keys(FIELD_NAMES), 'submit']);
        const { subject, submit } = config;

        Object.keys(TEXT_FIELDS)
            .filter((key) => config[key] !== undefined)
            .forEach((key) => this.#configureText(key, config[key]));
        if (subject !== undefined) {
            cy.get(selectors.field(FIELD_NAMES.subject)).select(subject);
            cy.get(`${selectors.field(FIELD_NAMES.subject)} option:selected`).should('have.text', subject);
        }
        if (submit) cy.get(selectors.submit).click();
    }

    /**
     * Verifies the form, and what it sent.
     * @param {object} expected - What must be true. A value left out is not checked.
     * @param {Object<string, string>} [expected.errors] - By field, the message it shows. No other field has one.
     * @param {object|boolean} [expected.sent] - Values the request must hold, with the shop's confirmation shown, or
     * false when nothing may have been sent. Needs a form opened with stubSend.
     * @example
     * contactPage.checkContactForm({ errors: { email: 'Email format is invalid' }, sent: false });
     */
    checkContactForm(expected) {
        requireExpectations(expected, ['errors', 'sent']);
        const { errors, sent } = expected;

        if (errors !== undefined) this.#checkErrors(errors);
        if (sent === false) cy.get('@send.all').should('have.length', 0);
        else if (sent !== undefined) {
            cy.wait('@send').its('request.body').should('deep.include', sent);
            this.verifyMessage('Thanks for your message! We will contact you shortly.');
        }
    }

    /**
     * Answers the send request in the browser, under the alias "send".
     */
    #stubSend() {
        cy.intercept('POST', '**/messages', (request) => {
            request.reply({ statusCode: 200, body: { ...request.body, id: 'stubbed', status: 'NEW' } });
        }).as('send');
    }

    /**
     * Replaces what one box holds.
     * @param {string} key - Field.
     * @param {string} value - What to type. An empty one empties the box.
     */
    #configureText(key, value) {
        const field = selectors.field(FIELD_NAMES[key]);

        cy.get(field).clear();
        if (value !== '') cy.get(field).type(value);
        cy.get(field).should('have.value', value);
    }

    /**
     * Verifies the errors shown, and that no other field has one.
     * @param {Object<string, string>} errors - By field, its message.
     */
    #checkErrors(errors) {
        requireKeys(errors, Object.keys(FIELD_NAMES));
        Object.entries(errors).forEach(([key, message]) => {
            cy.get(selectors.error(FIELD_NAMES[key])).should('be.visible').and('contain.text', message);
        });
        cy.get(selectors.anyError).should('have.length', Object.keys(errors).length);
    }
}

export default new ContactPage();
