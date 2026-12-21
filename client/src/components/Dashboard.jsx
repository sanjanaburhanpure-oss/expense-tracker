import { useEffect, useState } from 'react';
import { api } from '../api.js';

const COLORS = { Food: '#f97316', Travel: '#0ea5e9', Shopping: '#ec4899', Bills: '#eab308', Study: '#8b5cf6', Other: '#14b8a6' };
const money = (n) => `₹${n.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
const today = () => new Date().toLocaleDateString('en-CA');
const total = (list) => list.reduce((sum, e) => sum + e.amount, 0);

export default function Dashboard({ name, onLogout }) {
  const [items, setItems] = useState([]);
  const [month, setMonth] = useState(today().slice(0, 7));
  const [budget, setBudget] = useState(() => localStorage.getItem(`budget-${name}`) ?? '10000');
  const [error, setError] = useState('');

  const fail = (err) => (err.status === 401 ? onLogout() : setError(err.message));
  const load = () => api.list().then(setItems).catch(fail);
  useEffect(() => { load(); }, []);

  async function add(e) {
    e.preventDefault();
    const form = e.target;
    try {
      await api.create(Object.fromEntries(new FormData(form)));
      form.reset();
      setError('');
      await load();
    } catch (err) { fail(err); }
  }

  const remove = (id) => window.confirm('Delete this expense?') && api.remove(id).then(load).catch(fail);

  const shown = items.filter((e) => e.date.startsWith(month));
  const spent = total(shown);
  const byCategory = Object.keys(COLORS)
    .map((c) => ({ c, sum: total(shown.filter((e) => e.category === c)) }))
    .filter((x) => x.sum > 0);

  let end = 0;
  const slices = byCategory.map(({ c, sum }) => {
    const start = end;
    end += (sum / spent) * 100;
    return `${COLORS[c]} ${start}% ${end}%`;
  });

  return (
    <main>
      <header>
        <h1>Hi, {name}</h1>
        <input type="month" aria-label="Month" value={month} onChange={(e) => setMonth(e.target.value)} />
        <button onClick={onLogout}>Log out</button>
      </header>

      <section className="stats">
        <div className="hero">Spent this month<b>{money(spent)}</b>
          <progress value={spent} max={Number(budget) || 1} aria-label="Budget used" />
          {spent > budget ? `Over budget by ${money(spent - budget)}` : `${money(budget - spent)} left`}
        </div>
        <label className="card">Monthly budget (₹)
          <input type="number" min="0" value={budget} onChange={(e) => { setBudget(e.target.value); localStorage.setItem(`budget-${name}`, e.target.value); }} />
        </label>
        <div className="card">Entries<b>{shown.length}</b></div>
      </section>

      <section className="card chart">
        <div className="donut" style={{ background: slices.length ? `conic-gradient(${slices})` : 'var(--line)' }} />
        <ul>
          {byCategory.map(({ c, sum }) => (
            <li key={c}><i style={{ background: COLORS[c] }} />{c}<b>{money(sum)}</b></li>
          ))}
          {!spent && <li>Add an expense to see your chart.</li>}
        </ul>
      </section>

      <form className="card add" onSubmit={add}>
        <input name="title" placeholder="What did you buy?" required maxLength={60} />
        <input name="amount" type="number" step="0.01" min="0.01" placeholder="Amount (₹)" required />
        <select name="category" aria-label="Category">{Object.keys(COLORS).map((c) => <option key={c}>{c}</option>)}</select>
        <input name="date" type="date" aria-label="Date" defaultValue={today()} required />
        <button className="primary">Add expense</button>
      </form>
      {error && <p className="error" role="alert">{error}</p>}

      <ul className="list">
        {shown.map((e) => (
          <li className="card" key={e._id} style={{ borderLeft: `6px solid ${COLORS[e.category]}` }}>
            <span>{e.title}<small>{e.category}, {e.date.slice(0, 10)}</small></span>
            <b>{money(e.amount)}</b>
            <button onClick={() => remove(e._id)}>Delete</button>
          </li>
        ))}
      </ul>
    </main>
  );
}
