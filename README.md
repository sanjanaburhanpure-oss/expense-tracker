# Expense Tracker

A MERN app that helps students see where their money goes each month.

## Features
Register and log in with a username, monthly budget, category chart, add and delete expenses, per-user data.

## Stack
MongoDB, Express, React (Vite), Node.js, JWT, bcrypt

## Run
    cd server && npm install && cp .env.example .env && npm run dev
    cd client && npm install && npm run dev
Set JWT_SECRET in server/.env, then open http://localhost:5173. Tests: `cd server && npm test`.

## Known limitations
No editing of expenses, budget is saved only in the browser, no password reset.
