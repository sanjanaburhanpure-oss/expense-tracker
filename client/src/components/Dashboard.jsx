import { useEffect, useState } from 'react';
import { api } from '../api.js';
import Overview from './dashboard/Overview.jsx';
import Transactions from './dashboard/Transactions.jsx';
import Analytics from './dashboard/Analytics.jsx';
import Budgets from './dashboard/Budgets.jsx';
import Settings from './dashboard/Settings.jsx';
import '../dashboard.css';

const today = () => new Date().toLocaleDateString('en-CA');

const NAV_ITEMS = [
  ['Dashboard', 'grid'],
  ['Transactions', 'arrows'],
  ['Analytics', 'chart'],
  ['Budgets', 'wallet'],
  ['Settings', 'settings'],
];

export default function Dashboard({ name, onLogout }) {
  const [active, setActive] = useState('Dashboard');
  const [items, setItems] = useState([]);
  const [month, setMonth] = useState(today().slice(0, 7));
  const [budget, setBudget] = useState(0);
  const [profile, setProfile] = useState({ username: name, darkMode: false });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  function fail(err) {
    if (err.status === 401) onLogout();
    else setError(err.message);
  }

  async function load() {
    setLoading(true);
    setError('');
    try {
      const [transactions, currentProfile] = await Promise.all([api.list(), api.profile.get()]);
      setItems(transactions);
      setProfile(currentProfile);
      document.documentElement.dataset.theme = currentProfile.darkMode ? 'dark' : 'light';
      const saved = await api.budget.get(month);
      setBudget(Number(saved.amount) || 0);

      if (!saved.amount) {
        const legacy = Number(localStorage.getItem(`budget-${name}`));
        if (legacy > 0) {
          const migrated = await api.budget.set(month, legacy);
          setBudget(Number(migrated.amount) || 0);
          localStorage.removeItem(`budget-${name}`);
        }
      }
    } catch (err) {
      fail(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (!loading) {
      api.budget.get(month).then((value) => setBudget(Number(value.amount) || 0)).catch(fail);
    }
  }, [month]);

  async function createTransaction(body) {
    await api.create(body);
    await load();
  }

  async function updateTransaction(id, body) {
    await api.update(id, body);
    await load();
  }

  async function deleteTransaction(id) {
    await api.remove(id);
    await load();
  }

  async function saveBudget(amount) {
    const saved = await api.budget.set(month, amount);
    setBudget(Number(saved.amount) || 0);
  }

  async function saveProfile(body) {
    const updated = await api.profile.update(body);
    setProfile(updated);
  }

  async function changeTheme(darkMode) {
    setProfile((current) => ({ ...current, darkMode }));
    document.documentElement.dataset.theme = darkMode ? 'dark' : 'light';
    try {
      await api.profile.update({ darkMode });
    } catch (err) {
      fail(err);
    }
  }

  function navigate(label) {
    setActive(label);
    setMenuOpen(false);
  }

  const heading = active === 'Dashboard' ? 'Overview' : active;
  const subtitle = active === 'Dashboard'
    ? `Good to see you, ${name}. Here’s where your money stands.`
    : `Manage and review your ${active.toLowerCase()}.`;

  return (
    <div className="dashboard-app">
      <aside className={`dash-sidebar ${menuOpen ? 'open' : ''}`}>
        <div className="dash-brand"><span className="dash-brand-mark"><Icon name="growth" /></span><span>Expense<span>Tracker</span></span></div>
        <nav className="dash-nav" aria-label="Main navigation">
          {NAV_ITEMS.map(([label, icon]) => (
            <button type="button" key={label} className={active === label ? 'active' : ''} onClick={() => navigate(label)}><Icon name={icon} /><span>{label}</span></button>
          ))}
        </nav>
        <div className="dash-sidebar-footer">
          <button type="button" className="dash-profile-mini" onClick={() => navigate('Settings')}><span>{name.slice(0, 1).toUpperCase()}</span><div><strong>{name}</strong><small>Personal account</small></div></button>
          <button type="button" className="dash-logout" onClick={onLogout}><Icon name="logout" /><span>Log out</span></button>
        </div>
      </aside>
      {menuOpen && <button type="button" className="dash-menu-backdrop" onClick={() => setMenuOpen(false)} aria-label="Close menu" />}

      <main className="dash-main">
        <header className="dash-header">
          <button type="button" className="dash-mobile-menu" onClick={() => setMenuOpen(true)} aria-label="Open menu"><span /><span /><span /></button>
          <div><span className="dash-header-kicker">{active === 'Dashboard' ? 'PERSONAL FINANCE' : 'EXPENSE TRACKER'}</span><h1>{heading}</h1><p>{subtitle}</p></div>
          <div className="dash-header-actions">
            <button type="button" className="dash-theme-toggle" onClick={() => changeTheme(!profile.darkMode)} aria-label="Toggle dark mode"><Icon name={profile.darkMode ? 'sun' : 'moon'} /></button>
            <button type="button" className="dash-header-avatar" onClick={() => navigate('Settings')} aria-label="Open settings">{name.slice(0, 1).toUpperCase()}</button>
          </div>
        </header>

        {error && <div className="dash-error" role="alert"><span>!</span><p>{error}</p><button type="button" onClick={load}>Try again</button></div>}
        {loading ? <div className="dash-loading"><span /><span /><span /><p>Loading your finances...</p></div> : (
          <>
            {active === 'Dashboard' && <Overview items={items} month={month} budget={budget} onNavigate={navigate} />}
            {active === 'Transactions' && <Transactions items={items} onCreate={createTransaction} onUpdate={updateTransaction} onDelete={deleteTransaction} />}
            {active === 'Analytics' && <Analytics items={items} month={month} onMonthChange={setMonth} />}
            {active === 'Budgets' && <Budgets items={items} month={month} budget={budget} onSaveBudget={saveBudget} onMonthChange={setMonth} />}
            {active === 'Settings' && <Settings profile={profile} darkMode={profile.darkMode} onThemeChange={changeTheme} onSaveProfile={saveProfile} />}
          </>
        )}
      </main>
    </div>
  );
}

function Icon({ name }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="2" /><rect x="14" y="3" width="7" height="7" rx="2" /><rect x="3" y="14" width="7" height="7" rx="2" /><rect x="14" y="14" width="7" height="7" rx="2" /></>,
    arrows: <><path d="M4 7h15l-3-3M20 7l-3 3" /><path d="M20 17H5l3 3M4 17l3-3" /></>,
    chart: <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>,
    wallet: <><path d="M3 6h15a3 3 0 0 1 3 3v9H6a3 3 0 0 1-3-3V6Z" /><path d="M3 9h15M16 12h5" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.9 1.9-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5v.2H9.1V20a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3v-2.8h.1a1.7 1.7 0 0 0 1.5-1A1.7 1.7 0 0 0 4.3 8l-.1-.1L6.1 6l.1.1A1.7 1.7 0 0 0 8.1 6a1.7 1.7 0 0 0 1-1.5v-.2h2.8v.2A1.7 1.7 0 0 0 13 6a1.7 1.7 0 0 0 1.9-.1l.1-.1L16.9 8l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.5 1h.2V14h-.2a1.7 1.7 0 0 0-1.6 1Z" /></>,
    logout: <><path d="M10 5H5v14h5M14 8l4 4-4 4M8 12h10" /></>,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
    moon: <path d="M20 15.5A8.5 8.5 0 0 1 8.5 4a8.5 8.5 0 1 0 11.5 11.5Z" />,
    growth: <><path d="M5 18V9M12 18V5M19 18v-6" /><path d="m3 11 6-6 4 4 8-7" /></>,
  };
  return <svg className="dash-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">{paths[name]}</svg>;
}
