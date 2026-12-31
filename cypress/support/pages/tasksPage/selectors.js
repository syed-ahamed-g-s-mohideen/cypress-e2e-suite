const selectors = {
    title: '[data-test=task-title]', // Title of a new task
    priority: '[data-test=task-priority]', // Priority of a new task
    addButton: '[data-test=task-add]', // Adds the task
    error: '[data-test=task-error]', // What is wrong with the title
    row: '[data-test=task-row]', // One task in the list
    rowPriority: '[data-test=task-row-priority]', // Priority shown in a row
    rowCheckbox: 'input', // Ticks a task, inside its row
    rowDelete: 'button', // Deletes a task, inside its row
    count: '[data-test=task-count]', // Open tasks out of all tasks
    pressedFilter: '[data-filter][aria-pressed=true]', // The filter in use
    /**
     * Builds the selector of one filter button.
     * @param {string} filter - 'all', 'open' or 'done'.
     * @returns {string} The selector.
     */
    filterButton: (filter) => `[data-test=filter-${filter}]`,
};

export default selectors;
