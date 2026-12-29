import { addTask, deleteTask, getTasks, toggleTask } from './taskStore.js';
import { getTitleError } from './validation.js';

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
 * @param {string} [focusId] - Id of the task whose checkbox should keep keyboard focus.
 */
function update(change, focusId) {
    change();
    list.replaceChildren(...getTasks(filter).map(createRow));
    filterButtons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.filter === filter)));
    count.textContent = `${getTasks('open').length} of ${getTasks('all').length} open`;
    if (focusId) list.querySelector(`[data-id="${focusId}"] input`)?.focus();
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
    checkbox.addEventListener('change', () => update(() => toggleTask(task.id), task.id));

    const label = document.createElement('label');
    label.append(checkbox, ` ${task.title}`);

    const priority = document.createElement('span');
    priority.dataset.test = 'task-row-priority';
    priority.textContent = task.priority;

    const button = document.createElement('button');
    button.textContent = 'Delete';
    button.setAttribute('aria-label', `Delete ${task.title}`);
    button.addEventListener('click', () => {
        const rows = getTasks(filter);
        const index = rows.findIndex((item) => item.id === task.id);
        const nextId = (rows[index + 1] ?? rows[index - 1])?.id;
        update(() => deleteTask(task.id), nextId);
    });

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
