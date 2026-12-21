# Expense Tracker

A MERN app that helps students see where their money goes each month.

## Features
Register and log in with a username, manage income and expenses, edit and delete transactions, search/filter/sort transaction history, track MongoDB-backed monthly budgets, view category and cash-flow analytics, and configure account preferences. Financial totals and charts are calculated from each signed-in user's own transaction records.

## Stack
MongoDB, Express, React (Vite), Node.js, JWT, bcrypt

## Run
    cd server && npm install && cp .env.example .env && npm run dev
    cd client && npm install && npm run dev
Set JWT_SECRET in server/.env, then open http://localhost:5173. Tests: `cd server && npm test`.

## Tests
    cd server && npm test
    cd client && npm test
    cd client && npm run build
