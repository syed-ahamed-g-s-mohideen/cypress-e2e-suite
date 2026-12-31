const selectors = {
    /**
     * Builds the selector of one form field.
     * @param {string} name - Field name.
     * @returns {string} The selector.
     */
    field: (name) => `form [data-test=${name}]`,
    /**
     * Builds the selector of one field's error.
     * @param {string} name - Field name.
     * @returns {string} The selector.
     */
    error: (name) => `form [data-test=${name}-error]`,
    anyError: 'form [data-test$=-error]', // Every error shown
    submit: '[data-test=contact-submit]', // Sends the form
};

export default selectors;
