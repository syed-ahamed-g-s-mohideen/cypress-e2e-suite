const selectors = {
    title: '[data-test=task-title]', // Title of a new task
    priority: '[data-test=task-priority]', // Priority of a new task
    addButton: '[data-test=task-add]', // Adds the task
    error: '[data-test=task-error]', // What is wrong with the title
    row: '[data-test=task-row]', // One task in the list
    rowPriority: '[data-test=task-row-priority]', // Priority shown in a row
    count: '[data-test=task-count]', // Open tasks out of all tasks
    filterButton: (filter) => `[data-test=filter-${filter}]`, // Filter buttons, by filter name
};

export default selectors;
