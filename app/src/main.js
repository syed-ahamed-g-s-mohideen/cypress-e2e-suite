import { addTask, deleteTask, getTasks, toggleTask } from './taskStore.js';
import { getTitleError } from './validation.js';

/**
 * Finds one element of the page.
 * @param {string} name - Its data-test value.
 * @returns {Element|null} The element.
 */
const find = (name) => document.querySelector(`[data-test=${name}]`);
const form = find('task-form');
const error = find('task-error');
const list = find('task-list');
const count = find('task-count');
const filterButtons = [...document.querySelectorAll('[data-filter]')];

let filter = 'all';

/**
 * Makes a change and draws the page again.
 * @param {() => void} change - The change to make.
 * @param {string[]} [focusIds] - Ids of the tasks whose checkbox should have the focus. The first one that is still
 * listed gets it, or the title of a new task when none is.
 */
function update(change, focusIds) {
    change();
    list.replaceChildren(...getTasks(filter).map(createRow));
    filterButtons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.filter === filter)));
    count.textContent = `${getTasks('open').length} of ${getTasks('all').length} open`;
    if (!focusIds) return;
    const checkbox = focusIds.map((id) => list.querySelector(`[data-id="${id}"] input`)).find(Boolean);
    (checkbox ?? find('task-title')).focus();
}

/**
 * Finds the task to go to when another one leaves the list.
 * @param {string} id - Id of the task that may leave.
 * @returns {string|undefined} Id of the task after it, or before it when it is the last one.
 */
function getNeighbourId(id) {
    const rows = getTasks(filter);
    const index = rows.findIndex((item) => item.id === id);
    return (rows[index + 1] ?? rows[index - 1])?.id;
}

/**
 * Builds one row of the list.
 * @param {object} task - The task to show.
 * @returns {HTMLLIElement} The row.
 */
function createRow(task) {
    const row = document.createElement('li');
    row.dataset.test = 'task-row';
    row.dataset.id = task.id;
    row.classList.toggle('done', task.done);

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.done;
    checkbox.addEventListener('change', () => update(() => toggleTask(task.id), [task.id, getNeighbourId(task.id)]));

    const label = document.createElement('label');
    label.append(checkbox, ` ${task.title}`);

    const priority = document.createElement('span');
    priority.dataset.test = 'task-row-priority';
    priority.textContent = task.priority;

    const button = document.createElement('button');
    button.textContent = 'Delete';
    button.setAttribute('aria-label', `Delete ${task.title}`);
    button.addEventListener('click', () => update(() => deleteTask(task.id), [getNeighbourId(task.id)]));

    row.append(label, priority, button);
    return row;
}

form.addEventListener('submit', (event) => {
    event.preventDefault();
    const { title, priority } = Object.fromEntries(new FormData(form));
    error.textContent = getTitleError(title.trim(), getTasks('all'));
    if (error.textContent) return;
    update(() => addTask(title.trim(), priority));
    form.reset();
});

filterButtons.forEach((button) => {
    button.addEventListener('click', () => update(() => {
        filter = button.dataset.filter;
    }));
});

update(() => {});
