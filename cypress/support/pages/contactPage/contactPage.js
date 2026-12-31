import { SITES } from '@common/sites';
import { TIMEOUTS } from '@common/timeouts';
import accessibility from '@components/accessibility/accessibility';
import toaster from '@components/toaster/toaster';
import { attachComponent } from '@utils/attachComponent';
import { requireExpectations, requireKeys } from '@utils/options';

import selectors from './selectors';

// Form keys to site field names, in form order.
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
     * Opens the form once validation is ready.
     * @param {object} [options] - Settings.
     * @param {boolean} [options.stubSend] - Answers the send request in the browser.
     */
    open({ stubSend = false } = {}) {
        if (stubSend) this.#stubSend();
        cy.visit(`${SITES.shop}/contact`);
        cy.get(selectors.submit, { timeout: TIMEOUTS.pageReady }).should('be.visible');
        // Names become required only after the site sees no sign-in; earlier sends skip them.
        cy.get(selectors.field(FIELD_NAMES.firstName)).should('have.class', 'ng-invalid');
    }

    /**
     * Fills the form and optionally sends it.
     * @param {object} config - Values; omitted keys are skipped.
     * @param {string} [config.firstName] - Empty clears the box.
     * @param {string} [config.lastName] - Last name.
     * @param {string} [config.email] - Email.
     * @param {string} [config.subject] - Option text.
     * @param {string} [config.message] - Message.
     * @param {boolean} [config.submit] - Presses Send.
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
     * Verifies errors and what was sent.
     * @param {object} expected - Checks; omitted keys are skipped.
     * @param {Object<string, string>} [expected.errors] - Messages by field, and no others.
     * @param {object|boolean} [expected.sent] - Request values, or false for nothing sent; needs stubSend.
     * @example
     * contactPage.checkContactForm({ errors: { email: 'Email format is invalid' }, sent: false });
     */
    checkContactForm(expected) {
        requireExpectations(expected, ['errors', 'sent']);
        const { errors, sent } = expected;

        if (errors !== undefined) this.#checkErrors(errors);
        switch (sent) {
            case undefined:
                break;
            case false:
                cy.get('@send.all').should('have.length', 0);
                break;
            default:
                cy.wait('@send').its('request.body').should('deep.include', sent);
                this.verifyMessage('Thanks for your message! We will contact you shortly.');
        }
    }

    /**
     * Stubs the send request as "send".
     */
    #stubSend() {
        cy.intercept('POST', '**/messages', (request) => {
            request.reply({ statusCode: 200, body: { ...request.body, id: 'stubbed', status: 'NEW' } });
        }).as('send');
    }

    /**
     * Replaces a box's text.
     * @param {string} key - Field.
     * @param {string} value - Empty clears.
     */
    #configureText(key, value) {
        const field = selectors.field(FIELD_NAMES[key]);

        cy.get(field).clear();
        if (value !== '') cy.get(field).type(value);
        cy.get(field).should('have.value', value);
    }

    /**
     * Verifies exactly these errors.
     * @param {Object<string, string>} errors - Messages by field.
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
