const selectors = {
    field: (name) => `form [data-test=${name}]`, // Form fields, by field name
    error: (name) => `form [data-test=${name}-error]`, // Error of a field, by field name
    anyError: 'form [data-test$=-error]', // Every error shown
    submit: '[data-test=contact-submit]', // Sends the form
};

export default selectors;
