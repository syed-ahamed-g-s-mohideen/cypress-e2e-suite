import selectors from './selectors';

/**
 * Message shown after an action.
 */
class Toaster {
    /**
     * Verifies the message.
     * @param {string} message - Expected text.
     */
    verifyMessage(message) {
        cy.contains(selectors.message, message).should('be.visible');
    }
}

export default new Toaster();
