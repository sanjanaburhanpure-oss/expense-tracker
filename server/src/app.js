import express from 'express';
import cors from 'cors';
import expenses from './routes/expenses.js';
import auth from './routes/auth.js';
import budgets from './routes/budgets.js';
import profile from './routes/profile.js';
import requireAuth from './middleware/auth.js';
import { notFound, errorHandler } from './middleware/errors.js';

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/auth', auth);
app.use('/api/expenses', requireAuth, expenses);
app.use('/api/budgets', requireAuth, budgets);
app.use('/api/profile', requireAuth, profile);
app.use(notFound);
app.use(errorHandler);

export default app;
