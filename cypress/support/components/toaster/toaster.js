const selectors = {
    message: '[role=alert]',
};

/**
 * The short message a page shows after an action.
 */
class Toaster {
    /**
     * Verifies the message on screen.
     * @param {string} message - The text it must contain.
     */
    verifyMessage(message) {
        cy.contains(selectors.message, message).should('be.visible');
    }
}

export default new Toaster();
