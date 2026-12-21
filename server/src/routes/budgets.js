import { Router } from 'express';
import Budget from '../models/Budget.js';

const router = Router();
const wrap = (fn) => (req, res, next) => fn(req, res).catch(next);

router.get('/:month', wrap(async (req, res) => {
  if (!/^\d{4}-\d{2}$/.test(req.params.month)) {
    return res.status(400).json({ message: 'Invalid month' });
  }
  const budget = await Budget.findOne({ owner: req.userId, month: req.params.month });
  res.json(budget ?? { month: req.params.month, amount: 0 });
}));

router.put('/:month', wrap(async (req, res) => {
  if (!/^\d{4}-\d{2}$/.test(req.params.month)) {
    return res.status(400).json({ message: 'Invalid month' });
  }
  const amount = Number(req.body?.amount);
  if (!Number.isFinite(amount) || amount < 0) {
    return res.status(400).json({ message: 'Budget amount must be zero or greater' });
  }
  const budget = await Budget.findOneAndUpdate(
    { owner: req.userId, month: req.params.month },
    { amount },
    { new: true, upsert: true, runValidators: true }
  );
  res.json(budget);
}));

export default router;
