const MAX_TITLE_LENGTH = 40;

/**
 * Checks a new task's title.
 * @param {string} title - The title, without spaces around it.
 * @param {object[]} tasks - The tasks already in the list.
 * @returns {string} What is wrong with it, or an empty string.
 */
export function getTitleError(title, tasks) {
    if (!title) return 'Enter a task.';
    if (title.length > MAX_TITLE_LENGTH) return `Use ${MAX_TITLE_LENGTH} characters or fewer.`;
    if (tasks.some((task) => task.title.toLowerCase() === title.toLowerCase())) return 'This task is already in the list.';
    return '';
}
