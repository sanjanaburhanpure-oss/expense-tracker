# Expense Tracker

A full-stack MERN application for recording personal income and expenses, setting monthly spending budgets, and reviewing financial activity through a responsive dashboard. The application includes username/password registration and login, JWT-protected financial APIs, MongoDB persistence, transaction management, analytics, account preferences, and light/dark themes.

> Developed as a portfolio project for a Software Developer Intern technical assessment.

## Problem Statement

It is easy to lose track of everyday spending when transactions, income, and monthly limits are spread across different places. Without a clear view of cash flow, users may find it difficult to understand spending patterns or see how much of a budget remains.

## Project Objectives

- Provide a single place to record income and expenses.
- Summarize saved transactions into monthly balances, category totals, and trends.
- Let users manage monthly spending budgets and see utilization warnings.
- Protect financial records behind authenticated, user-scoped API routes.
- Present the information in a responsive finance dashboard.

## Features

- Register and log in using a username and password.
- Store password hashes and issue JWTs for authenticated sessions.
- Create, edit, search, filter, sort, and delete income and expense transactions.
- Record transaction descriptions, amounts, categories, types, and dates.
- Review monthly balance, income, expenses, savings, recent activity, and category breakdowns.
- View monthly and yearly income-versus-expense analytics and savings summaries.
- Create and persist monthly budgets, review remaining amounts, and see threshold/over-budget alerts.
- Change the dashboard theme and update the account password.
- Responsive Dashboard, Transactions, Analytics, Budgets, and Settings views.

Financial summaries are calculated from the signed-in user's saved transactions; the application does not populate the dashboard with sample financial records.

## Technology Stack

| Area | Technologies |
| --- | --- |
| Frontend | React 18, Vite 5, JavaScript, CSS |
| Backend | Node.js, Express 4 |
| Database | MongoDB, Mongoose 8 |
| Authentication | JSON Web Tokens (`jsonwebtoken`), password hashing (`bcryptjs`) |
| Testing | Node.js built-in test runner, Supertest, `mongodb-memory-server` |

## Architecture

```text
React application (Vite, localhost:5173)
        │  /api requests (Vite development proxy)
        ▼
Express API (default localhost:5000)
  ├── /api/auth       registration and login
  ├── /api/expenses   JWT-protected transactions
  ├── /api/budgets    JWT-protected monthly budgets
  └── /api/profile    JWT-protected account preferences
        │
        ▼
MongoDB (Mongoose models and collections)
```

- **Frontend:** `client/src` contains the React application, dashboard views, API client, and finance calculation helpers. The Vite development server proxies `/api` requests to `http://localhost:5000`.
- **Backend:** `server/src/server.js` loads environment variables, connects to MongoDB, and starts the Express app. `server/src/app.js` mounts the API routers and shared error handling.
- **API and authentication:** Registration and login are public endpoints. Login returns a JWT; the frontend sends it in the `Authorization: Bearer <token>` header for protected API requests. The authentication middleware verifies the token and provides the user ID used to scope records.
- **MongoDB:** Mongoose models persist users, transactions, and monthly budgets. Transaction and budget routes derive the owner from the verified JWT rather than accepting an owner ID from the request body.

## Project Structure

```text
expense-tracker/
├── README.md
├── client/
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   ├── src/
│   │   ├── App.jsx
│   │   ├── api.js
│   │   ├── main.jsx
│   │   ├── styles.css
│   │   ├── dashboard.css
│   │   ├── lib/
│   │   │   └── finance.js
│   │   └── components/
│   │       ├── Auth.jsx
│   │       ├── Dashboard.jsx
│   │       └── dashboard/
│   │           ├── Analytics.jsx
│   │           ├── Budgets.jsx
│   │           ├── ConfirmDialog.jsx
│   │           ├── Overview.jsx
│   │           ├── Settings.jsx
│   │           └── Transactions.jsx
│   └── tests/
│       └── finance.test.js
└── server/
    ├── .env.example
    ├── package.json
    ├── package-lock.json
    ├── src/
    │   ├── app.js
    │   ├── server.js
    │   ├── controllers/       # Reserved; current routes contain handlers
    │   ├── middleware/
    │   │   ├── auth.js
    │   │   └── errors.js
    │   ├── models/
    │   │   ├── Budget.js
    │   │   ├── Expense.js
    │   │   └── User.js
    │   └── routes/
    │       ├── auth.js
    │       ├── budgets.js
    │       ├── expenses.js
    │       └── profile.js
    └── tests/
        └── api.test.js
```

## Windows Setup

### Prerequisites

- Node.js and npm.
- MongoDB running locally, or access to a MongoDB deployment whose URI you are authorized to use.
- Git, if cloning the repository.

Clone the repository and enter its folder:

```powershell
git clone https://github.com/sanjanaburhanpure-oss/expense-tracker.git
Set-Location .\expense-tracker
```

### Configure the environment

Create a local server environment file from the committed example:

```powershell
Copy-Item .\server\.env.example .\server\.env
```

Open `server\.env` and set values appropriate for your local environment:

```dotenv
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/expense_tracker
JWT_SECRET=replace-with-a-long-random-secret
```

These are example/local-development values, not production credentials. Replace the JWT placeholder with a long, unique secret. Keep `server\.env` private and do not commit real credentials. For a hosted database, use its connection string in `MONGO_URI` without publishing it.

### Install dependencies

In PowerShell, from the repository root:

```powershell
Set-Location .\server
npm install

Set-Location ..\client
npm install
Set-Location ..
```

### Run the backend and frontend separately

Open two PowerShell terminals at the repository root.

**Terminal 1 — backend:**

```powershell
Set-Location .\server
npm run dev
```

The backend reads `server\.env`, connects to MongoDB, and listens on port `5000` by default.

**Terminal 2 — frontend:**

```powershell
Set-Location .\client
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`). In development, the Vite configuration forwards `/api` calls to `http://localhost:5000`.

## API Endpoints

All paths below are mounted under `/api`. Protected routes require an `Authorization: Bearer <JWT>` header.

| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | No | Create an account with `username` and `password`. |
| `POST` | `/api/auth/login` | No | Verify credentials and return a JWT and username. |
| `GET` | `/api/expenses` | Yes | List the authenticated user's transactions, ordered by date. |
| `POST` | `/api/expenses` | Yes | Create an income or expense transaction. |
| `PATCH` | `/api/expenses/:id` | Yes | Update an owned transaction. |
| `DELETE` | `/api/expenses/:id` | Yes | Delete an owned transaction; returns `204` on success. |
| `GET` | `/api/budgets/:month` | Yes | Read the user's budget for a `YYYY-MM` month. |
| `PUT` | `/api/budgets/:month` | Yes | Create or update the user's budget amount for a `YYYY-MM` month. |
| `GET` | `/api/profile` | Yes | Read the authenticated user's username and theme preference. |
| `PATCH` | `/api/profile` | Yes | Update the theme preference, or change a password using `currentPassword` and `newPassword`. |

Transaction fields include `title`, `amount`, `category`, `date`, and `type` (`income` or `expense`). Legacy records without a type are treated as expenses. For transaction writes, the server selects supported fields and sets the owner from the authenticated token. Budget writes use an `amount`; profile password changes require the current password and a new password of at least six characters.

## Tests and Verification

Run the backend API tests:

```powershell
Set-Location .\server
npm test
```

The backend suite uses Supertest and an in-memory MongoDB instance. It covers registration/login setup, expense create/list/delete, invalid input and missing authentication, income transaction creation and editing, budget persistence and profile theme preferences.

Run the client finance calculation tests:

```powershell
Set-Location .\client
npm test
```

The client suite covers income/expense totals, monthly summaries (including legacy expenses without a type), category totals, and monthly/yearly series.

**Last recorded results in this project history:** backend tests passed (5/5), client tests passed (4/4), and the Vite production build succeeded with 42 modules transformed. These test results do not constitute browser-based end-to-end testing or verification against a live MongoDB deployment.

## Production Build

From PowerShell:

```powershell
Set-Location .\client
npm run build
```

Vite writes the production bundle to `client\dist`. This builds the frontend; it does not deploy the application or start a production API server.

## Screenshots

No screenshots are included yet. Add genuine captures of the running application in this section when available.

> **Dashboard:** _Screenshot placeholder — add an actual dashboard capture._
>
> **Transactions:** _Screenshot placeholder — add an actual transaction history capture._
>
> **Analytics and budgets:** _Screenshot placeholder — add actual analytics/budget captures._
>
> **Login and registration:** _Screenshot placeholder — add actual authentication screen captures._

## Demo Video

[Add a demo video link here](#demo-video-placeholder) — placeholder only; no demo video URL is currently available.

<a id="demo-video-placeholder"></a>

## AI-Assisted Development Experience

CodeZero was used as an AI coding assistant during iterative implementation. I reviewed the existing code and specified behavior to preserve before requesting changes, then checked the generated work against the repository and its tests/build output. AI suggestions were treated as implementation assistance rather than as proof of correctness; the project history records automated tests and production builds, but not browser-based acceptance testing.

### CodeZero Activities

1. **Login and registration redesign:** CodeZero helped create a responsive split-screen authentication design and an accessible show/hide password control. I checked the existing authentication API and session handling to ensure they remained in use; the client production build succeeded.
2. **Transaction and account APIs:** CodeZero helped add income transaction support, transaction updates, MongoDB-backed monthly budgets, and profile/theme preferences. I inspected that protected operations use the verified token's user ID and reviewed the backend API test results (5/5 passed).
3. **Financial calculations and dashboard views:** CodeZero helped separate finance calculations into reusable client helpers and build the Dashboard, Transactions, Analytics, Budgets, and Settings views. I reviewed the calculations against the test cases; all four client finance tests passed.
4. **Unified visual design and final verification:** CodeZero helped align dashboard styling with the login/register palette and remove the database-storage label from Settings without removing backend MongoDB usage. I verified the requested label was absent and reviewed the final frontend build and both test suites; browser-level visual and interaction checks remain unverified.

## Known Limitations and Unverified Areas

- Password reset, account deletion, username changes, and transaction import/export are not implemented.
- The project has no deployment configuration or deployed demo URL documented here.
- Responsive layouts and browser-console behavior have not been verified through automated or manual browser testing.
- The backend test suite uses an in-memory MongoDB instance; connection to a separately configured live MongoDB service is not verified by those tests.
- Automated tests cover finance calculations and selected API behaviors, but do not cover every UI interaction or explicitly exercise cross-account access with multiple authenticated users.
