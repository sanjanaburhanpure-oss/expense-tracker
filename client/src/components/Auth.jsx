import { useState } from 'react';
import { api } from '../api.js';

export default function Auth({ onLogin }) {
  const [mode, setMode] = useState('login');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [showPassword, setShowPassword] = useState(false);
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
    <main className="auth-page">
      <div className="auth-layout">
        <section className="auth-showcase" aria-label="Expense Tracker overview">
          <a className="auth-brand" href="/" aria-label="Expense Tracker home">
            <span className="auth-brand-mark" aria-hidden="true">
              <svg viewBox="0 0 32 32" fill="none">
                <path d="M7 22.5 13.2 16l4.3 4.2L25 11.5" />
                <path d="M18.5 11.5H25v6.5" />
                <circle cx="16" cy="16" r="14" />
              </svg>
            </span>
            <span>Expense<span className="auth-brand-light">Tracker</span></span>
          </a>

          <div className="auth-showcase-copy">
            <span className="auth-eyebrow"><span /> CLARITY FOR EVERY DAY</span>
            <h1>Make your money<br />feel more <em>manageable.</em></h1>
            <p>A calmer way to understand your spending, stay on budget, and feel good about what comes next.</p>
          </div>

          <div className="auth-visual" aria-hidden="true">
            <div className="auth-orbit auth-orbit-one" />
            <div className="auth-orbit auth-orbit-two" />
            <div className="auth-insight-card">
              <div className="auth-insight-top">
                <span className="auth-insight-icon">✦</span>
                <span>YOUR MONEY, IN FOCUS</span>
                <span className="auth-insight-dots">•••</span>
              </div>
              <div className="auth-chart-heading">A clearer view of your habits</div>
              <div className="auth-chart">
                <div className="auth-chart-grid"><i /><i /><i /></div>
                <svg viewBox="0 0 420 125" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="authChartFill" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#b9a5ff" stopOpacity=".38" />
                      <stop offset="100%" stopColor="#b9a5ff" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path d="M0 92 C35 80 38 86 70 65 S110 82 145 57 S190 68 220 42 S263 61 296 35 S344 51 374 22 S400 27 420 10 V125 H0Z" fill="url(#authChartFill)" />
                  <path d="M0 92 C35 80 38 86 70 65 S110 82 145 57 S190 68 220 42 S263 61 296 35 S344 51 374 22 S400 27 420 10" fill="none" stroke="#d3c7ff" strokeWidth="3" />
                  <circle cx="296" cy="35" r="5" fill="#fff" stroke="#c3b0ff" strokeWidth="3" />
                </svg>
              </div>
              <div className="auth-chart-labels"><span>PLAN</span><span>TRACK</span><span>GROW</span><span>REPEAT</span></div>
            </div>
            <div className="auth-float-card">
              <span className="auth-float-check">✓</span>
              <span><b>Small steps add up</b><small>Build a habit that works for you</small></span>
            </div>
          </div>
          <div className="auth-showcase-footer">A little more clarity. A lot more confidence.</div>
        </section>

        <section className="auth-panel" aria-label={isNew ? 'Create your account' : 'Log in'}>
          <div className="auth-form-wrap">
            <div className="auth-mobile-brand">
              <span className="auth-brand-mark" aria-hidden="true">
                <svg viewBox="0 0 32 32" fill="none">
                  <path d="M7 22.5 13.2 16l4.3 4.2L25 11.5" />
                  <path d="M18.5 11.5H25v6.5" />
                  <circle cx="16" cy="16" r="14" />
                </svg>
              </span>
              <span>Expense<span className="auth-brand-light">Tracker</span></span>
            </div>
            <div className="auth-form-heading">
              <span className="auth-form-kicker">{isNew ? 'GET STARTED' : 'WELCOME BACK'}</span>
              <h2>{isNew ? 'Create your account' : 'Good to see you.'}</h2>
              <p>{isNew ? 'Set up your account and take the first step toward clearer finances.' : 'Sign in to pick up where you left off.'}</p>
            </div>

            {notice && <p className="auth-message auth-notice" role="status">{notice}</p>}
            <form key={mode} onSubmit={submit}>
              <label className="auth-field" htmlFor="auth-username">
                <span>Username</span>
                <span className="auth-input-wrap">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5" /><path d="M5 20c.4-3.3 3.2-5.5 7-5.5s6.6 2.2 7 5.5" /></svg>
                  <input id="auth-username" name="username" placeholder="Enter your username" autoComplete="username" required minLength={3} maxLength={30} />
                </span>
              </label>
              <label className="auth-field" htmlFor="auth-password">
                <span>Password</span>
                <span className="auth-input-wrap">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>
                  <input id="auth-password" name="password" type={showPassword ? 'text' : 'password'} placeholder="Enter your password" autoComplete={isNew ? 'new-password' : 'current-password'} required minLength={6} />
                  <button className="auth-password-toggle" type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </span>
                {isNew && <small className="auth-field-hint">Use at least 6 characters.</small>}
              </label>
              {error && <p className="auth-message auth-error error" role="alert">{error}</p>}
              <button className="auth-submit" type="submit">
                {isNew ? 'Create account' : 'Sign in'} <span aria-hidden="true">→</span>
              </button>
            </form>

            <div className="auth-switch">
              <span>{isNew ? 'Already have an account?' : 'New to Expense Tracker?'}</span>
              <button type="button" onClick={() => { setMode(isNew ? 'login' : 'register'); setError(''); setNotice(''); setShowPassword(false); }}>
                {isNew ? 'Sign in' : 'Create an account'}
              </button>
            </div>
            <div className="auth-security-note">
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2.5 16 5v4.7c0 3.7-2.5 6.4-6 7.8-3.5-1.4-6-4.1-6-7.8V5l6-2.5Z" /><path d="m7.5 9.8 1.7 1.7 3.5-3.6" /></svg>
              Your information stays private and secure
            </div>
          </div>
          <div className="auth-panel-footer">© {new Date().getFullYear()} Expense Tracker <span>•</span> Spend with intention.</div>
        </section>
      </div>
    </main>
  );
}
