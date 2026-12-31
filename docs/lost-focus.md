# The focus that went nowhere

## What a person saw

Tab to a task in the list and press the space bar to tick it. The task is ticked. Press Tab to go on, and the focus is
back at the top of the page. For someone who works with the keyboard, every tick meant going through the page again.

With a mouse nothing was wrong, so it was easy to miss.

## Why

After each change the app drew the whole list again:

```js
list.replaceChildren(...getTasks(filter).map(createRow));
```

The box that had the focus was thrown away, and a new one that looked the same took its place. A browser does not know
that they are the same, so the focus was gone.

## Why no test noticed

The tests ticked tasks with a click and then checked the title, the tick and the count. All were right. A scan with
axe does not find this either: it looks at the page as it stands, and not at what happens after a key is pressed.

## The test

```js
tasksPage.toggleTaskWithKeyboard(FIRST_TASK);
tasksPage.verifyDone(FIRST_TASK, true);
tasksPage.verifyCheckboxFocused(FIRST_TASK);

tasksPage.deleteTask(FIRST_TASK);
tasksPage.verifyTasks([SECOND_TASK]);
tasksPage.verifyCheckboxFocused(SECOND_TASK);
```

## The fix, twice

After drawing the list, the app gives the focus to the box of the same task. After a delete, the next task gets it.

A review of that fix found a case it left out: with the filter on "open", a task that is ticked leaves the list, so there
was no box to go to. The app now looks for the same task, then for the one beside it, and with an empty list it goes to
the title of a new task. A second test has both cases.
