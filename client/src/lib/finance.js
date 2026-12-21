export const getType = (item) => item.type === 'income' ? 'income' : 'expense';

export const monthKey = (date) => {
  const value = new Date(date);
  if (Number.isNaN(value.getTime())) return '';
  return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}`;
};

export function summarize(items) {
  const result = items.reduce((result, item) => {
    const amount = Number(item.amount) || 0;
    if (getType(item) === 'income') result.income += amount;
    else result.expenses += amount;
    return result;
  }, { income: 0, expenses: 0, balance: 0 });
  result.balance = result.income - result.expenses;
  return result;
}

export function summarizeMonth(items, month) {
  const filtered = items.filter((item) => monthKey(item.date) === month);
  const result = summarize(filtered);
  result.balance = result.income - result.expenses;
  result.transactions = filtered;
  return result;
}

export function byCategory(items) {
  return items.reduce((result, item) => {
    if (getType(item) === 'expense') {
      const category = item.category || 'Other';
      result[category] = (result[category] || 0) + (Number(item.amount) || 0);
    }
    return result;
  }, {});
}

export function monthlySeries(items, monthCount = 6, endMonth) {
  const end = endMonth ? new Date(`${endMonth}-01T00:00:00`) : new Date();
  const result = [];
  for (let index = monthCount - 1; index >= 0; index -= 1) {
    const date = new Date(end.getFullYear(), end.getMonth() - index, 1);
    const month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const summary = summarizeMonth(items, month);
    result.push({ month, income: summary.income, expenses: summary.expenses, savings: summary.balance });
  }
  return result;
}

export function yearlySeries(items, year) {
  const result = [];
  for (let month = 1; month <= 12; month += 1) {
    const key = `${year}-${String(month).padStart(2, '0')}`;
    const summary = summarizeMonth(items, key);
    result.push({ month: key, income: summary.income, expenses: summary.expenses, savings: summary.balance });
  }
  return result;
}
