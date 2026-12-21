import { Router } from 'express';
import Expense from '../models/Expense.js';

const router = Router();
const wrap = (fn) => (req, res, next) => fn(req, res).catch(next);
// Accept only known fields; owner always comes from the token
const pick = ({ title, amount, category, date, type } = {}) => {
  const value = { title, amount, category, date };
  if (type === 'income' || type === 'expense') value.type = type;
  return value;
};

router.get('/', wrap(async (req, res) => {
  res.json(await Expense.find({ owner: req.userId }).sort({ date: -1, createdAt: -1 }));
}));

router.post('/', wrap(async (req, res) => {
  res.status(201).json(await Expense.create({ ...pick(req.body), owner: req.userId }));
}));

router.patch('/:id', wrap(async (req, res) => {
  const data = pick(req.body);
  const doc = await Expense.findOneAndUpdate(
    { _id: req.params.id, owner: req.userId },
    data,
    { new: true, runValidators: true }
  );
  if (!doc) return res.status(404).json({ message: 'Expense not found' });
  res.json(doc);
}));

router.delete('/:id', wrap(async (req, res) => {
  const doc = await Expense.findOneAndDelete({ _id: req.params.id, owner: req.userId });
  if (!doc) return res.status(404).json({ message: 'Expense not found' });
  res.status(204).end();
}));

export default router;
