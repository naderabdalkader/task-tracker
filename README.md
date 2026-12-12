# Task Tracker CLI

A simple command line app to manage your tasks. Built with Node.js, no external libraries. Tasks are saved in a local `tasks.json` file.

## Requirements

- Node.js

## Web UI

The project also includes a web interface built with plain HTML, CSS, and
JavaScript. The same Node.js server serves the page and the tasks API, so one
command is enough — no packages need to be installed.

From the project folder, run:

```bash
npm start
```

Then open <http://localhost:3000> in your browser and click **Your Tasks**.
From the bottom navigation bar you can view, add, update, and delete tasks.
Changes are saved to `src/tasks.json`, the same file the CLI uses.

### API

| Method | Route | Description |
| --- | --- | --- |
| `GET` | `/api/tasks` | List all tasks |
| `POST` | `/api/tasks` | Add a task, e.g. `{"name":"Buy milk","status":"todo"}` |
| `PATCH` | `/api/tasks/:id` | Update a task's `name` and/or `status` |
| `DELETE` | `/api/tasks/:id` | Delete a task |

## CLI usage

Run all commands from the project folder.

### Add a task
node src/task-cli.js add Buy milk

### List tasks
node src/task-cli.js list
node src/task-cli.js list todo
node src/task-cli.js list in-progress
node src/task-cli.js list done

### Update a task
node src/task-cli.js update 1 name New name
node src/task-cli.js update 1 status done

### Mark a task
node src/task-cli.js mark-in-progress 1
node src/task-cli.js mark-done 1

### Delete a task
node src/task-cli.js delete 1

## Task properties

Each task has: id, name, status (todo, in-progress, done), created_at, updated_at.

## What I learned

Reading and writing files with fs, working with arrays (find, filter), reading command line arguments with process.argv, and handling errors.
