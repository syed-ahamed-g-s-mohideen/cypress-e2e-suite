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
 * Checks whether a saved entry has the shape of a task.
 * @param {unknown} entry - Entry read from storage.
 * @returns {boolean} True when it has an id, a text title and a true or false done.
 */
function isTask(entry) {
    return Boolean(entry)
        && typeof entry.id === 'string'
        && typeof entry.title === 'string'
        && typeof entry.done === 'boolean';
}

/**
 * Reads the saved tasks. Damaged entries are dropped, so the page always opens.
 * @returns {object[]} The saved tasks.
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
 * Returns the tasks a filter lets through.
 * @param {string} filter - 'all', 'open' or 'done'.
 * @returns {object[]} The matching tasks, oldest first.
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
