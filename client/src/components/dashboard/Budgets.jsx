import { useState } from 'react';
import { byCategory, monthKey, summarizeMonth } from '../../lib/finance.js';

const COLORS = ['#7454c7', '#55a3df', '#e36ca5', '#e6ad55', '#65a98b', '#8da2b7'];
const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

export default function Budgets({ items, month, budget, onSaveBudget, onMonthChange }) {
  const [draft, setDraft] = useState(String(budget || ''));
  const [saving, setSaving] = useState(false);
  const summary = summarizeMonth(items, month);
  const categories = Object.entries(byCategory(items.filter((item) => monthKey(item.date) === month))).sort((a, b) => b[1] - a[1]);
  const used = budget > 0 ? Math.min((summary.expenses / budget) * 100, 100) : 0;

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    try {
      await onSaveBudget(Number(draft || 0));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="dash-view">
      <div className="dash-toolbar dash-toolbar-end"><input type="month" value={month} onChange={(event) => { onMonthChange(event.target.value); setDraft(''); }} aria-label="Budget month" /></div>
      <div className="dash-budget-grid">
        <article className="dash-card dash-budget-form-card">
          <span className="dash-section-kicker">MONTHLY LIMIT</span>
          <h2>Set your budget</h2>
          <p>Choose a spending target for the selected month.</p>
          <form onSubmit={submit}>
            <label>Budget amount<input type="number" min="0" step="100" value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="10000" /></label>
            <button type="submit" className="dash-btn dash-btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save budget'}</button>
          </form>
        </article>
        <article className="dash-card dash-budget-summary">
          <div className="dash-card-heading"><div><span className="dash-section-kicker">UTILIZATION</span><h2>Monthly overview</h2></div></div>
          <div className="dash-big-budget"><strong>{money(summary.expenses)}</strong><span>of {budget > 0 ? money(budget) : 'no budget set'}</span></div>
          <div className="dash-progress"><span className={used >= 100 ? 'danger' : used >= 80 ? 'warning' : ''} style={{ width: `${used}%` }} /></div>
          <div className="dash-budget-stats"><div><span>Spent</span><strong>{money(summary.expenses)}</strong></div><div><span>Remaining</span><strong className={summary.expenses > budget ? 'dash-negative' : ''}>{money(Math.max(budget - summary.expenses, 0))}</strong></div></div>
          {budget > 0 && summary.expenses >= budget * .8 && <div className={summary.expenses > budget ? 'dash-budget-alert dash-budget-danger' : 'dash-budget-alert'}>{summary.expenses > budget ? `Over budget by ${money(summary.expenses - budget)}` : 'Approaching your monthly budget'}</div>}
        </article>
      </div>
      <article className="dash-card dash-category-progress-card">
        <div className="dash-card-heading"><div><span className="dash-section-kicker">SPENDING MIX</span><h2>Category progress</h2></div></div>
        {categories.length ? <div className="dash-category-progress-list">{categories.map(([category, amount], index) => (
          <div className="dash-category-progress-row" key={category}><div><span><i style={{ background: COLORS[index % COLORS.length] }} />{category}</span><strong>{money(amount)}</strong></div><div className="dash-progress"><span style={{ width: `${budget > 0 ? Math.min((amount / budget) * 100, 100) : 0}%`, background: COLORS[index % COLORS.length] }} /></div></div>
        ))}</div> : <div className="dash-empty"><span>◇</span><p>No category spending recorded for this month.</p></div>}
      </article>
    </div>
  );
}
