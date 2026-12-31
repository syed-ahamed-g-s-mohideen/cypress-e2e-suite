import { addTask, deleteTask, getTasks, toggleTask } from './taskStore.js';
import { getTitleError } from './validation.js';

/**
 * Finds one element.
 * @param {string} name - data-test value.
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
 * Applies a change and redraws.
 * @param {() => void} change - The change to make.
 * @param {string[]} [focusIds] - Tasks to focus, first listed one wins; else the title box.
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
 * Finds the neighbour of a task that may leave.
 * @param {string} id - Task id.
 * @returns {string|undefined} Id of the next task, else the previous.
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
