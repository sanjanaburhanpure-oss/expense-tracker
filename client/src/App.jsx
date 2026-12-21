import { useState } from 'react';
import Auth from './components/Auth.jsx';
import Dashboard from './components/Dashboard.jsx';

export default function App() {
  const [name, setName] = useState(() => localStorage.getItem('name'));

  function login(session) {
    localStorage.setItem('token', session.token);
    localStorage.setItem('name', session.name);
    setName(session.name);
  }

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('name');
    setName(null);
  }

  return name ? <Dashboard name={name} onLogout={logout} /> : <Auth onLogin={login} />;
}
