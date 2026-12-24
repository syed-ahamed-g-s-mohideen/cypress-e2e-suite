const selectors = {
    table: 'table', // The list of records
    add: '#addNewRecordButton', // Opens the form of a new record
    search: '#searchBox', // Filters the list
    edit: '[title=Edit]', // Opens a record's form
    delete: '[title=Delete]', // Deletes a record
    form: {
        modal: '.modal-content', // The open form
        field: (name) => `#userForm #${name}`, // Form fields, by field id
        invalidFields: '#userForm input:invalid', // Fields the form refuses
        submit: '#userForm #submit', // Saves the form
    },
};

export default selectors;
