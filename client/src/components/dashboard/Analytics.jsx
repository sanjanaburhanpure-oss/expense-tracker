import { useState } from 'react';
import { byCategory, monthKey, summarizeMonth, yearlySeries } from '../../lib/finance.js';

const COLORS = ['#7454c7', '#9b82df', '#d0a3df', '#72a6c9', '#e1ad72', '#65a98b', '#8da2b7'];
const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

export default function Analytics({ items, month, onMonthChange }) {
  const [year, setYear] = useState(month.slice(0, 4));
  const monthItems = items.filter((item) => monthKey(item.date) === month);
  const monthSummary = summarizeMonth(items, month);
  const categoryTotals = byCategory(monthItems);
  const categories = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);
  const series = yearlySeries(items, year);
  const max = Math.max(...series.flatMap((point) => [point.income, point.expenses]), 1);

  return (
    <div className="dash-view">
      <div className="dash-toolbar dash-toolbar-end"><input type="month" value={month} onChange={(event) => { onMonthChange(event.target.value); setYear(event.target.value.slice(0, 4)); }} aria-label="Analytics month" /></div>
      <div className="dash-analytics-grid">
        <article className="dash-card dash-analytics-large">
          <div className="dash-card-heading">
            <div><span className="dash-section-kicker">YEARLY OVERVIEW</span><h2>Income vs. expenses</h2></div>
            <select value={year} onChange={(event) => setYear(event.target.value)} aria-label="Report year">{[...new Set([year, ...items.map((item) => item.date?.slice(0, 4)).filter(Boolean)])].sort().map((value) => <option key={value}>{value}</option>)}</select>
          </div>
          <div className="dash-bar-chart">
            {series.map((point, index) => (
              <div className="dash-bar-group" key={point.month} title={`${point.month}: Income ${money(point.income)}, Expenses ${money(point.expenses)}, Savings ${money(point.savings)}`}>
                <div className="dash-bar-pair"><span style={{ height: `${(point.income / max) * 100}%` }} /><span className="expense" style={{ height: `${(point.expenses / max) * 100}%` }} /></div>
                <small>{new Date(`${point.month}-01T00:00:00`).toLocaleDateString('en-IN', { month: 'narrow' })}</small>
              </div>
            ))}
          </div>
          <div className="dash-chart-legend"><span><i className="income" />Income</span><span><i className="expense" />Expenses</span></div>
        </article>

        <article className="dash-card dash-category-report">
          <div className="dash-card-heading"><div><span className="dash-section-kicker">THIS MONTH</span><h2>Category analysis</h2></div></div>
          {categories.length ? <div className="dash-category-report-list">{categories.map(([category, amount], index) => {
            const percentage = monthSummary.expenses ? (amount / monthSummary.expenses) * 100 : 0;
            return <div className="dash-category-report-row" key={category}><div><span><i style={{ background: COLORS[index % COLORS.length] }} />{category}</span><strong>{money(amount)}</strong></div><div className="dash-mini-progress"><span style={{ width: `${percentage}%`, background: COLORS[index % COLORS.length] }} /></div><small>{Math.round(percentage)}% of expenses</small></div>;
          })}</div> : <div className="dash-empty"><span>◇</span><p>No expense categories for this month.</p></div>}
        </article>
      </div>

      <div className="dash-analytics-cards">
        <article className="dash-card dash-insight-card"><span className="dash-insight-icon">↗</span><div><small>Income this month</small><strong>{money(monthSummary.income)}</strong></div></article>
        <article className="dash-card dash-insight-card"><span className="dash-insight-icon warm">↘</span><div><small>Expenses this month</small><strong>{money(monthSummary.expenses)}</strong></div></article>
        <article className="dash-card dash-insight-card"><span className="dash-insight-icon green">◇</span><div><small>Net savings</small><strong>{money(monthSummary.balance)}</strong></div></article>
        <article className="dash-card dash-insight-card"><span className="dash-insight-icon">#</span><div><small>Savings rate</small><strong>{monthSummary.income ? `${Math.max(0, Math.round((monthSummary.balance / monthSummary.income) * 100))}%` : '0%'}</strong></div></article>
      </div>
    </div>
  );
}
