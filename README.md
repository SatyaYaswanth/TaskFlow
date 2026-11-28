# TaskFlow – Smart Task Management Dashboard

TaskFlow is a responsive task management dashboard built using **HTML5, CSS3 and vanilla JavaScript**. It allows users to create, update, delete, search, filter and track tasks. Tasks persist in the browser using `localStorage`.

## Features

- Create, edit and delete tasks
- Set task priority, due date and status
- Mark tasks as completed or reopen them
- Search tasks by title or description
- Filter by priority
- Views for all tasks, today, upcoming and completed tasks
- Dynamic dashboard statistics
- Persistent data using browser local storage
- Responsive layout for desktop, tablet and mobile
- Accessible labels and keyboard-friendly modal closing

## Tech stack

- HTML5 – semantic page structure and forms
- CSS3 – custom styling, Flexbox, Grid and media queries
- JavaScript (ES6+) – DOM manipulation, events, array methods, objects and localStorage

## Run locally

1. Download or clone this repository.
2. Open the project folder in VS Code.
3. Open `index.html` in a browser.

You can also use the VS Code Live Server extension for local development.

## Project structure

```text
taskflow/
├── index.html
├── style.css
├── script.js
└── README.md
```

## Concepts demonstrated

| Concept | Where it is used |
|---|---|
| Semantic HTML | Header, nav, main, section, article and form |
| CSS Flexbox and Grid | Sidebar, statistics cards and task layout |
| Responsive design | CSS media queries |
| DOM manipulation | Rendering task cards and dashboard statistics |
| Event handling | Form submission, clicks, search and filters |
| Array methods | `filter()`, `map()`, `find()`, `sort()` |
| Objects | Task data model |
| localStorage | Saving and loading tasks |
| JSON | Serializing task data for browser storage |

## Data storage note

This is a frontend-only demonstration. Data is stored in the browser's local storage on the device and browser where the app is used. It does not include user authentication, cloud synchronization or a backend database.

## Future improvements

- Add drag-and-drop task organization
- Add categories and tags
- Add dark mode
- Connect a Spring Boot REST API and database
- Add authentication and multi-user workspaces

## Author

Mogallapalli Satya Yaswanth
