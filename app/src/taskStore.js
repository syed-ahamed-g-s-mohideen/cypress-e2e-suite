const STORAGE_KEY = 'tasks';

// Which tasks each filter lets through.
const FILTERS = {
    /**
     * Lets every task through.
     * @returns {boolean} True.
     */
    all: () => true,
    /**
     * Lets the tasks through that are still to do.
     * @param {{done: boolean}} task - A task.
     * @returns {boolean} True when it is not done.
     */
    open: (task) => !task.done,
    /**
     * Lets the finished tasks through.
     * @param {{done: boolean}} task - A task.
     * @returns {boolean} True when it is done.
     */
    done: (task) => task.done,
};

/**
 * Checks the shape of a saved entry.
 * @param {unknown} entry - Stored value.
 * @returns {boolean} True when it is a task.
 */
function isTask(entry) {
    return Boolean(entry)
        && typeof entry.id === 'string'
        && typeof entry.title === 'string'
        && typeof entry.done === 'boolean';
}

/**
 * Reads saved tasks, dropping damaged ones.
 * @returns {object[]} Saved tasks.
 */
function load() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
        return Array.isArray(saved) ? saved.filter(isTask) : [];
    } catch {
        return [];
    }
}

let tasks = load();

/**
 * Replaces the tasks and saves them.
 * @param {object[]} next - The new tasks.
 */
function save(next) {
    tasks = next;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

/**
 * Returns the tasks a filter shows.
 * @param {string} filter - 'all', 'open' or 'done'.
 * @returns {object[]} Tasks, oldest first.
 */
export function getTasks(filter) {
    return tasks.filter(FILTERS[filter]);
}

/**
 * Adds an open task.
 * @param {string} title - Task title.
 * @param {string} priority - Task priority.
 */
export function addTask(title, priority) {
    save([...tasks, { id: crypto.randomUUID(), title, priority, done: false }]);
}

/**
 * Switches a task between open and done.
 * @param {string} id - Task id.
 */
export function toggleTask(id) {
    save(tasks.map((task) => (task.id === id ? { ...task, done: !task.done } : task)));
}

/**
 * Deletes a task.
 * @param {string} id - Task id.
 */
export function deleteTask(id) {
    save(tasks.filter((task) => task.id !== id));
}
