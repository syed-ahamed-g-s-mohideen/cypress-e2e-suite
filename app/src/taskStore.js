const STORAGE_KEY = 'tasks';

const FILTERS = {
    all: () => true,
    open: (task) => !task.done,
    done: (task) => task.done,
};

/**
 * Reads the saved tasks. Damaged data counts as no tasks, so the page always opens.
 * @returns {object[]} The saved tasks.
 */
function load() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
        return Array.isArray(saved) ? saved : [];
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
