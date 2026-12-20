# Ledger — Personal Expense Tracker

Ledger is a full-stack personal expense tracker built with the MERN stack. It lets a user record, review, update, and delete everyday expenses, filter them by month and category, and view total spending with a category-wise breakdown.

> **Project status:** This repository contains the local application source code. A production deployment, hosted demo, and real application screenshots have not been included in the supplied project archive. The local demonstration steps below can be used to present the application.

## Features and functionality

- **Add expenses:** Save a title, amount, category, date, and optional note.
- **View expenses:** Display saved expenses, ordered by date (newest first).
- **Edit expenses:** Update an existing expense.
- **Delete expenses:** Remove an expense after confirmation.
- **Filter expenses:** Filter the list by month, category, or both.
- **Spending summary:** Show the total expenditure for the selected filters.
- **Category breakdown:** Group spending by category and show totals and record counts.
- **Input validation:** Validate required titles, positive amounts, allowed categories, and field lengths.
- **Backend tests:** Exercise create, read, update, delete, filtering, summary, and validation behaviour.

### Supported expense categories

`Food`, `Transport`, `Housing`, `Health`, `Leisure`, and `Other`.

## Technologies used

| Layer | Technologies | Purpose |
|---|---|---|
| Frontend | React 18, Vite, JavaScript, CSS | User interface and client-side state |
| Backend | Node.js, Express 4 | HTTP server and REST API |
| Database | MongoDB, Mongoose | Persistent expense storage and schema validation |
| Middleware | CORS, dotenv, Express JSON parser | Cross-origin requests and configuration |
| Testing | Jest, Supertest, mongodb-memory-server | Automated API tests using an in-memory MongoDB instance |

## Application architecture

The application is split into a React frontend, an Express API, and a MongoDB database.

```text
Browser
  React + Vite (client, http://localhost:5173)
        |
        | HTTP / JSON requests to /api/expenses
        | Vite proxies /api to http://localhost:5000
        v
  Node.js + Express (server, http://localhost:5000)
        |
        | Mongoose queries / aggregation
        v
  MongoDB (mongodb://127.0.0.1:27017/ledger)
```

### Main project structure

```text
ledger/
├── client/
│   ├── src/
│   │   ├── App.jsx          # Main UI, form state, filters and expense actions
│   │   ├── api.js            # Fetch wrapper for backend API calls
│   │   ├── main.jsx          # React entry point
│   │   └── styles.css        # Application styling
│   ├── index.html
│   ├── package.json
│   └── vite.config.js        # Proxies /api requests to the backend
├── server/
│   ├── middleware/
│   │   └── error.js          # Not-found and centralized error handling
│   ├── models/
│   │   └── Expense.js        # Mongoose expense schema and validation
│   ├── routes/
│   │   └── expenses.js       # Expense CRUD, filters and summary endpoints
│   ├── tests/
│   │   └── expenses.test.js  # Backend API tests
│   ├── app.js                # Express app and middleware configuration
│   ├── server.js             # MongoDB connection and server startup
│   ├── .env.example          # Example environment configuration
│   └── package.json
└── README.md
```

### Request flow example: adding an expense

1. The user fills in the expense form in `client/src/App.jsx`.
2. The frontend calls `api.create()` from `client/src/api.js`.
3. The browser sends a `POST /api/expenses` request with JSON data.
4. The Express route in `server/routes/expenses.js` selects the accepted fields and calls the Mongoose `Expense` model.
5. Mongoose validates and stores the document in MongoDB.
6. The API returns the created expense, and the frontend reloads the list and summary.

## Setup and installation

### Prerequisites

Install the following before running the application:

- [Node.js LTS](https://nodejs.org/) (includes npm)
- [MongoDB Community Server](https://www.mongodb.com/try/download/community)
- Optional: [MongoDB Compass](https://www.mongodb.com/products/tools/compass) to inspect the local database
- [Git](https://git-scm.com/downloads) to clone the repository

### 1. Get the source code

After this project is published, clone it with the repository URL:

```powershell
git clone https://github.com/<YOUR_GITHUB_USERNAME>/<YOUR_REPOSITORY_NAME>.git
cd <YOUR_REPOSITORY_NAME>
```

Or download the repository ZIP from GitHub and extract it.

### 2. Start MongoDB

On Windows, open **Command Prompt as Administrator** and run:

```cmd
net start MongoDB
```

If the MongoDB service is already running, it does not need to be started again. The default local connection used by this project is:

```text
mongodb://127.0.0.1:27017/ledger
```

### 3. Configure the backend

Open a terminal in the project root and create the backend environment file:

```powershell
Copy-Item server/.env.example server/.env
```

The example configuration is:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/ledger
```

Change `MONGO_URI` only if your MongoDB instance uses a different connection string. Do not commit your real `.env` file or database credentials.

### 4. Install backend dependencies

```powershell
cd server
npm install
```

### 5. Install frontend dependencies

Open a **second terminal** at the project root and run:

```powershell
cd client
npm install
```

## Run the application

Keep MongoDB running, then start the backend and frontend in separate terminals.

**Terminal 1 — backend** (from the `server` directory):

```powershell
npm run dev
```

The API should start at `http://localhost:5000` after connecting to MongoDB. The terminal prints `API on :5000`.

**Terminal 2 — frontend** (from the `client` directory):

```powershell
npm run dev
```

Vite prints a local URL, normally `http://localhost:5173`. Open that address in your browser.

To stop either development server, focus its terminal and press `Ctrl + C`. MongoDB is a separate Windows service and can remain running.

## Short local demonstration

A local walkthrough can be recorded or shown in the browser with these steps:

1. Open the Ledger page at `http://localhost:5173`.
2. Add an expense such as **Lunch**, amount **150**, category **Food**, and today's date.
3. Confirm that the new expense appears in the list and that the total/category breakdown updates.
4. Change the month or category filter and observe the filtered results and summary.
5. Edit the expense amount, save it, and then try deleting the record.

> **Screenshots/demo link:** No screenshot files or hosted demonstration URL were present in the supplied project archive. Before submitting, capture genuine screenshots of the running app and add them under `docs/screenshots/`, or add a public screen-recording link here. Do not link to a placeholder or an unhosted local URL as a public demo.

Suggested screenshot filenames:

- `docs/screenshots/dashboard.png` — initial dashboard and total
- `docs/screenshots/add-expense.png` — expense form with an example entry
- `docs/screenshots/category-summary.png` — category breakdown and filtered list

## REST API reference

All endpoints are mounted under `/api/expenses`.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/expenses` | List expenses; supports `month=YYYY-MM` and `category` query parameters |
| `GET` | `/api/expenses/summary` | Return total spending and totals/counts by category; supports the same filters |
| `POST` | `/api/expenses` | Create an expense |
| `PUT` | `/api/expenses/:id` | Update an expense |
| `DELETE` | `/api/expenses/:id` | Delete an expense |

Example create request body:

```json
{
  "title": "Lunch",
  "amount": 150,
  "category": "Food",
  "date": "2026-12-20",
  "note": "Lunch with friends"
}
```

## Run tests and build the frontend

**Backend API tests** (run from `server/`):

```powershell
npm test
```

The tests use `mongodb-memory-server`, so they run against a temporary in-memory MongoDB instance rather than the local `ledger` database. On the first run, that package may need to download a MongoDB binary.

**Frontend production build** (run from `client/`):

```powershell
npm run build
```

## AI development experience — Code0

Code0 (also referred to as CodeZero) is an AI-assisted development workspace for VS Code. It can help a developer understand a codebase, explore relationships between files, plan changes, and work with a connected coding agent. See the [CodeZero VS Code Marketplace listing](https://marketplace.visualstudio.com/items?itemName=frigga.code0) and [CodeZero website](https://www.frigga.cloud/codezero).

**Important: personalize this section before publishing.** The supplied ZIP contains the application source code, but it does not contain Code0 chat history, prompts, or activity logs. The tasks below are project-relevant examples for you to keep only if they accurately describe how you used Code0. Do not claim a task you did not perform with it.

Possible Code0-assisted tasks to verify and adapt:

1. **Understanding the project structure:** Used Code0 to trace how the React UI (`App.jsx`), API helper (`api.js`), Express routes, and Mongoose model connect.
2. **Planning expense CRUD behaviour:** Used Code0 to plan or refine the create, list, update, and delete flow across the frontend and backend.
3. **Reviewing validation and error handling:** Used Code0 to inspect the expense schema rules, API input validation, and centralized error responses.
4. **Debugging frontend/backend integration:** Used Code0 to investigate API request paths, Vite's `/api` proxy, and the MongoDB connection/configuration flow.
5. **Reviewing tests and documentation:** Used Code0 to understand or improve the Jest/Supertest API tests and to organize setup and run instructions.

In my workflow, AI assistance should be treated as a development aid: I review generated suggestions, run the application and tests, and verify changes before accepting them.

## Current scope and limitations

- The supplied version is configured for a local MongoDB database by default.
- Authentication and separate user accounts are not implemented.
- This repository does not include cloud deployment configuration or a hosted demo URL.
- Budget planning, income tracking, recurring transactions, and data export are not implemented in this version.

## Repository submission checklist

Before sharing the public repository:

- [ ] Replace the GitHub clone URL placeholders with the actual repository URL.
- [ ] Review the Code0 section and remove any task that does not match your real experience.
- [ ] Add genuine screenshots or a public demonstration link.
- [ ] Confirm `.env` and other secrets are not committed.
- [ ] Run the backend tests and frontend production build.
