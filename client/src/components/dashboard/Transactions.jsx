import { useState } from 'react';
import ConfirmDialog from './ConfirmDialog.jsx';

const EXPENSE_CATEGORIES = ['Food', 'Travel', 'Shopping', 'Bills', 'Study', 'Other'];
const INCOME_CATEGORIES = ['Salary', 'Freelance', 'Investment', 'Gift', 'Other'];
const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
const today = () => new Date().toLocaleDateString('en-CA');

export default function Transactions({ items, onCreate, onUpdate, onDelete }) {
  const [query, setQuery] = useState('');
  const [type, setType] = useState('all');
  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState('date-desc');
  const [editing, setEditing] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [formOpen, setFormOpen] = useState(false);

  const filtered = items
    .filter((item) => type === 'all' || (item.type || 'expense') === type)
    .filter((item) => category === 'all' || item.category === category)
    .filter((item) => `${item.title} ${item.category}`.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => {
      if (sort === 'amount-desc') return b.amount - a.amount;
      if (sort === 'amount-asc') return a.amount - b.amount;
      if (sort === 'title') return a.title.localeCompare(b.title);
      if (sort === 'date-asc') return new Date(a.date) - new Date(b.date);
      return new Date(b.date) - new Date(a.date);
    });

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(item) {
    setEditing(item);
    setFormOpen(true);
  }

  async function submit(event) {
    event.preventDefault();
    const form = event.target;
    const body = Object.fromEntries(new FormData(form));
    body.amount = Number(body.amount);
    if (editing) await onUpdate(editing._id, body);
    else await onCreate(body);
    setFormOpen(false);
    setEditing(null);
  }

  async function deleteConfirmed() {
    await onDelete(confirm._id);
    setConfirm(null);
  }

  const categories = [...new Set(items.map((item) => item.category).filter(Boolean))];

  return (
    <div className="dash-view">
      <div className="dash-toolbar">
        <div className="dash-search"><span aria-hidden="true">⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search transactions" aria-label="Search transactions" /></div>
        <div className="dash-filter-row">
          <select value={type} onChange={(event) => setType(event.target.value)} aria-label="Transaction type"><option value="all">All types</option><option value="income">Income</option><option value="expense">Expenses</option></select>
          <select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Category"><option value="all">All categories</option>{categories.map((value) => <option key={value}>{value}</option>)}</select>
          <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort transactions"><option value="date-desc">Newest first</option><option value="date-asc">Oldest first</option><option value="amount-desc">Highest amount</option><option value="amount-asc">Lowest amount</option><option value="title">Name</option></select>
          <button type="button" className="dash-btn dash-btn-primary" onClick={openCreate}>+ Add transaction</button>
        </div>
      </div>

      <article className="dash-card dash-table-card">
        {filtered.length ? (
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead><tr><th>Transaction</th><th>Category</th><th>Date</th><th>Type</th><th className="dash-align-right">Amount</th><th><span className="dash-visually-hidden">Actions</span></th></tr></thead>
              <tbody>{filtered.map((item) => (
                <tr key={item._id}>
                  <td><strong>{item.title}</strong></td>
                  <td><span className="dash-category-pill">{item.category || 'Other'}</span></td>
                  <td>{new Date(item.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                  <td><span className={`dash-type dash-type-${item.type || 'expense'}`}>{item.type === 'income' ? 'Income' : 'Expense'}</span></td>
                  <td className={`dash-align-right ${item.type === 'income' ? 'dash-positive' : ''}`}><strong>{item.type === 'income' ? '+' : '-'}{money(item.amount)}</strong></td>
                  <td><div className="dash-row-actions"><button type="button" onClick={() => openEdit(item)} aria-label={`Edit ${item.title}`}>Edit</button><button type="button" onClick={() => setConfirm(item)} aria-label={`Delete ${item.title}`}>Delete</button></div></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        ) : <div className="dash-empty dash-empty-large"><span>◇</span><h3>No transactions found</h3><p>Try changing your filters or add a new transaction.</p><button type="button" className="dash-btn dash-btn-primary" onClick={openCreate}>Add transaction</button></div>}
      </article>

      {formOpen && (
        <TransactionForm item={editing} onSubmit={submit} onCancel={() => { setFormOpen(false); setEditing(null); }} />
      )}
      <ConfirmDialog open={Boolean(confirm)} title="Delete transaction?" message={confirm ? `This will permanently remove "${confirm.title}".` : ''} onCancel={() => setConfirm(null)} onConfirm={deleteConfirmed} />
    </div>
  );
}

function TransactionForm({ item, onSubmit, onCancel }) {
  const [selectedType, setSelectedType] = useState(item?.type || 'expense');
  const categories = selectedType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  return (
    <div className="dash-dialog-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onCancel()}>
      <form className="dash-dialog dash-form-dialog" onSubmit={onSubmit} key={item?._id || 'new'}>
        <div className="dash-dialog-heading"><div><span className="dash-section-kicker">{item ? 'UPDATE RECORD' : 'NEW RECORD'}</span><h3>{item ? 'Edit transaction' : 'Add transaction'}</h3></div><button type="button" className="dash-modal-close" onClick={onCancel} aria-label="Close">×</button></div>
        <div className="dash-type-toggle">
          {['expense', 'income'].map((value) => <button type="button" key={value} className={selectedType === value ? 'active' : ''} onClick={() => setSelectedType(value)}>{value === 'income' ? 'Income' : 'Expense'}</button>)}
        </div>
        <input type="hidden" name="type" value={selectedType} />
        <label>Description<input name="title" defaultValue={item?.title || ''} required maxLength={60} placeholder="What is this transaction for?" /></label>
        <div className="dash-form-grid">
          <label>Amount (₹)<input name="amount" type="number" min="0.01" step="0.01" defaultValue={item?.amount || ''} required placeholder="0.00" /></label>
          <label>Date<input name="date" type="date" defaultValue={item?.date?.slice(0, 10) || today()} required /></label>
        </div>
        <label>Category<select name="category" defaultValue={item?.category || categories[0]}>{categories.map((value) => <option key={value}>{value}</option>)}</select></label>
        <div className="dash-dialog-actions"><button type="button" className="dash-btn dash-btn-secondary" onClick={onCancel}>Cancel</button><button type="submit" className="dash-btn dash-btn-primary">{item ? 'Save changes' : 'Add transaction'}</button></div>
      </form>
    </div>
  );
}
