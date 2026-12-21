import test from 'node:test';
import assert from 'node:assert/strict';
import { summarize, summarizeMonth, byCategory, monthlySeries, yearlySeries } from '../src/lib/finance.js';

const items = [
  { title: 'Salary', amount: 50000, type: 'income', category: 'Salary', date: '2026-12-01T00:00:00.000Z' },
  { title: 'Groceries', amount: 3000, type: 'expense', category: 'Food', date: '2026-12-08T00:00:00.000Z' },
  { title: 'Train', amount: 800, category: 'Travel', date: '2026-12-10T00:00:00.000Z' },
  { title: 'Rent', amount: 12000, type: 'expense', category: 'Bills', date: '2026-11-01T00:00:00.000Z' },
];

test('summarizes income and expense types', () => {
  assert.deepEqual(summarize(items), { income: 50000, expenses: 15800, balance: 34200 });
});

test('summarizes a selected month and treats missing type as expense', () => {
  assert.deepEqual(summarizeMonth(items, '2026-12'), {
    income: 50000,
    expenses: 3800,
    balance: 46200,
    transactions: [items[0], items[1], items[2]],
  });
});

test('groups expense categories only', () => {
  assert.deepEqual(byCategory(items), { Food: 3000, Travel: 800, Bills: 12000 });
});

test('builds monthly and yearly series from real records', () => {
  const monthly = monthlySeries(items, 3, '2026-12');
  assert.equal(monthly.length, 3);
  assert.equal(monthly[2].income, 50000);
  assert.equal(monthly[2].expenses, 3800);

  const yearly = yearlySeries(items, 2026);
  assert.equal(yearly.length, 12);
  assert.equal(yearly[10].expenses, 12000);
  assert.equal(yearly[11].expenses, 3800);
});
