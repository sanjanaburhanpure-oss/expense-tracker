import { useState } from 'react';
import { api } from '../api.js';

export default function Auth({ onLogin }) {
  const [mode, setMode] = useState('login');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const isNew = mode === 'register';

  async function submit(e) {
    e.preventDefault();
    try {
      const data = await api.auth(mode, Object.fromEntries(new FormData(e.target)));
      if (!isNew) return onLogin(data);
      setMode('login');
      setError('');
      setNotice(data.message);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="auth">
      <h1>Expense Tracker</h1>
      <p>{isNew ? 'Create your account.' : 'Log in to see your spending.'}</p>
      {notice && <p role="status">{notice}</p>}
      <form key={mode} onSubmit={submit}>
        <input name="username" placeholder="Username" required minLength={3} maxLength={30} />
        <input name="password" type="password" placeholder="Password" required minLength={6} />
        <button>{isNew ? 'Register' : 'Log in'}</button>
      </form>
      {error && <p className="error" role="alert">{error}</p>}
      <button onClick={() => { setMode(isNew ? 'login' : 'register'); setError(''); setNotice(''); }}>
        {isNew ? 'I already have an account' : 'Create an account'}
      </button>
    </main>
  );
}
