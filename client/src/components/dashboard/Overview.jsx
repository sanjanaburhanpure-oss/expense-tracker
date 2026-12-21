import { byCategory, monthKey, summarizeMonth } from '../../lib/finance.js';

const COLORS = { Food: '#7c5cd6', Travel: '#55a3df', Shopping: '#e36ca5', Bills: '#e6ad55', Study: '#8a74d7', Salary: '#55ad88', Freelance: '#55ad88', Investment: '#55ad88', Gift: '#55ad88', Other: '#8ba1b5' };
const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

export default function Overview({ items, month, budget, onNavigate }) {
  const monthItems = items.filter((item) => monthKey(item.date) === month);
  const summary = summarizeMonth(items, month);
  const categories = byCategory(monthItems);
  const categoryRows = Object.entries(categories).sort((a, b) => b[1] - a[1]);
  const spent = summary.expenses;
  const percentage = budget > 0 ? Math.min((spent / budget) * 100, 100) : 0;
  const recent = [...monthItems].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);

  return (
    <div className="dash-view">
      <div className="dash-kpis">
        <article className="dash-card dash-kpi dash-kpi-primary">
          <span className="dash-kpi-label">Total Balance</span>
          <strong>{money(summary.balance)}</strong>
          <small>Income minus expenses this month</small>
        </article>
        <article className="dash-card dash-kpi">
          <span className="dash-kpi-label">Total Income</span>
          <strong className="dash-positive">{money(summary.income)}</strong>
          <small>{monthItems.filter((item) => item.type === 'income').length} deposits this month</small>
        </article>
        <article className="dash-card dash-kpi">
          <span className="dash-kpi-label">Total Expenses</span>
          <strong>{money(summary.expenses)}</strong>
          <small>{monthItems.filter((item) => item.type !== 'income').length} transactions this month</small>
        </article>
        <article className="dash-card dash-kpi">
          <span className="dash-kpi-label">Monthly Savings</span>
          <strong>{money(summary.balance)}</strong>
          <small>{summary.income ? `${Math.max(0, Math.round((summary.balance / summary.income) * 100))}% of income` : 'No income recorded'}</small>
        </article>
      </div>

      <div className="dash-overview-grid">
        <article className="dash-card dash-trend-card">
          <div className="dash-card-heading">
            <div><span className="dash-section-kicker">CASH FLOW</span><h2>Monthly spending</h2></div>
            <button type="button" className="dash-link" onClick={() => onNavigate('Analytics')}>View analytics</button>
          </div>
          <TrendChart items={items} month={month} />
        </article>

        <article className="dash-card dash-category-card">
          <div className="dash-card-heading"><div><span className="dash-section-kicker">BREAKDOWN</span><h2>Expense categories</h2></div></div>
          {categoryRows.length ? (
            <>
              <div className="dash-donut" style={{ background: donutGradient(categoryRows) }}>
                <div><strong>{money(spent)}</strong><span>spent</span></div>
              </div>
              <div className="dash-category-list">
                {categoryRows.slice(0, 5).map(([category, amount]) => (
                  <div key={category}><span><i style={{ background: COLORS[category] }} />{category}</span><strong>{money(amount)}</strong></div>
                ))}
              </div>
            </>
          ) : <EmptyState text="Add an expense to see its category breakdown." />}
        </article>
      </div>

      <div className="dash-bottom-grid">
        <article className="dash-card dash-recent">
          <div className="dash-card-heading"><div><span className="dash-section-kicker">ACTIVITY</span><h2>Recent transactions</h2></div><button type="button" className="dash-link" onClick={() => onNavigate('Transactions')}>View all</button></div>
          {recent.length ? <div className="dash-recent-list">{recent.map((item) => (
            <div className="dash-transaction-row" key={item._id}>
              <span className="dash-transaction-icon" style={{ background: `${COLORS[item.category] || COLORS.Other}18`, color: COLORS[item.category] || COLORS.Other }}>{item.type === 'income' ? '↓' : '↑'}</span>
              <span className="dash-transaction-main"><strong>{item.title}</strong><small>{item.category || 'Other'} · {new Date(item.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</small></span>
              <strong className={item.type === 'income' ? 'dash-positive' : ''}>{item.type === 'income' ? '+' : '-'}{money(item.amount)}</strong>
            </div>
          ))}</div> : <EmptyState text="No transactions recorded for this month." />}
        </article>
        <article className="dash-card dash-budget-card">
          <div className="dash-card-heading"><div><span className="dash-section-kicker">MONTHLY PLAN</span><h2>Budget progress</h2></div><button type="button" className="dash-link" onClick={() => onNavigate('Budgets')}>Manage</button></div>
          <div className="dash-budget-ring" style={{ '--progress': `${percentage * 3.6}deg` }}>
            <div><strong>{Math.round(percentage)}%</strong><span>used</span></div>
          </div>
          <div className="dash-budget-copy"><strong>{money(Math.max(budget - spent, 0))}</strong><span>{budget ? 'remaining this month' : 'Set a monthly budget'}</span></div>
          {budget > 0 && spent >= budget * .8 && <div className={spent > budget ? 'dash-budget-alert dash-budget-danger' : 'dash-budget-alert'}>{spent > budget ? `Over budget by ${money(spent - budget)}` : 'Approaching your monthly budget'}</div>}
        </article>
      </div>
    </div>
  );
}

function TrendChart({ items, month }) {
  const [year, monthNumber] = month.split('-').map(Number);
  const points = [];
  for (let index = 5; index >= 0; index -= 1) {
    const date = new Date(year, monthNumber - 1 - index, 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const summary = summarizeMonth(items, key);
    points.push({ key, label: date.toLocaleDateString('en-IN', { month: 'short' }), income: summary.income, expenses: summary.expenses });
  }
  const max = Math.max(...points.flatMap((point) => [point.income, point.expenses]), 1);
  const line = (field) => points.map((point, index) => `${index * 20},${90 - (point[field] / max) * 72}`).join(' ');
  return (
    <div className="dash-trend-chart" role="img" aria-label="Six month income and expense trend">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        {[18, 42, 66, 90].map((y) => <line key={y} x1="0" x2="100" y1={y} y2={y} />)}
        <polyline className="dash-line-income" points={line('income')} />
        <polyline className="dash-line-expense" points={line('expenses')} />
      </svg>
      <div className="dash-chart-labels">{points.map((point) => <span key={point.key}>{point.label}</span>)}</div>
      <div className="dash-chart-legend"><span><i className="income" />Income</span><span><i className="expense" />Expenses</span></div>
    </div>
  );
}

function donutGradient(rows) {
  let start = 0;
  const segments = rows.map(([category, amount]) => {
    const total = rows.reduce((sum, [, value]) => sum + value, 0);
    const end = start + (amount / total) * 100;
    const segment = `${COLORS[category] || COLORS.Other} ${start}% ${end}%`;
    start = end;
    return segment;
  });
  return `conic-gradient(${segments.join(',')})`;
}

function EmptyState({ text }) {
  return <div className="dash-empty"><span>◇</span><p>{text}</p></div>;
}
