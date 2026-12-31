const selectors = {
    table: 'table', // The list of records
    rows: 'table tbody tr', // One row per record
    add: '#addNewRecordButton', // Opens the form of a new record
    search: '#searchBox', // Filters the list
    edit: '[title=Edit]', // Opens a record's form
    delete: '[title=Delete]', // Deletes a record
    form: {
        modal: '.modal-content', // The open form
        close: '.modal-header .btn-close', // Closes the form without saving
        /**
         * Builds the selector of one form field.
         * @param {string} id - Field id.
         * @returns {string} The selector.
         */
        field: (id) => `#userForm #${id}`,
        validated: '#userForm.was-validated', // The form after it was checked
        invalidFields: '#userForm input:invalid', // Fields the form refuses
        submit: '#userForm #submit', // Saves the form
    },
};

export default selectors;
