# Task Tracker CLI

A simple Command Line Interface (CLI) application to track and manage your daily tasks.

## Project URL
https://roadmap.sh/projects/task-tracker

## Features
- Add new tasks
- List all tasks
- Update task description
- Delete tasks
- Change task status (`in-progress`, `done`)

## How to Use

1. Clone the repository:
```bash
git clone <YOUR-GITHUB-REPO-URL>
cd task-tracker

# Add task
node app.js add "Buy groceries"

# List tasks
node app.js list

# Update task
node app.js update 1 "Buy groceries and cook"

# Mark status
node app.js mark-in-progress 1
node app.js mark-done 1

# Delete task
node app.js delete 1