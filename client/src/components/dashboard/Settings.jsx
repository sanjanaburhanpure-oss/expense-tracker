import { useState } from 'react';

export default function Settings({ profile, darkMode, onThemeChange, onSaveProfile }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      await onSaveProfile({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setMessage('Password updated successfully.');
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="dash-view">
      <div className="dash-settings-grid">
        <article className="dash-card dash-settings-card">
          <div className="dash-settings-heading"><div className="dash-profile-avatar">{profile.username?.slice(0, 1).toUpperCase() || 'U'}</div><div><span className="dash-section-kicker">ACCOUNT</span><h2>{profile.username}</h2></div></div>
          <div className="dash-profile-detail"><span>Account type</span><strong>Personal</strong></div>
        </article>
        <article className="dash-card dash-settings-card">
          <span className="dash-section-kicker">APPEARANCE</span><h2>Theme</h2>
          <div className="dash-theme-options">
            <button type="button" className={!darkMode ? 'active' : ''} onClick={() => onThemeChange(false)}><span className="dash-theme-preview light"><i /><i /><i /></span><strong>Light</strong></button>
            <button type="button" className={darkMode ? 'active' : ''} onClick={() => onThemeChange(true)}><span className="dash-theme-preview dark"><i /><i /><i /></span><strong>Dark</strong></button>
          </div>
        </article>
        <article className="dash-card dash-settings-card dash-password-card">
          <span className="dash-section-kicker">SECURITY</span><h2>Change password</h2>
          <form onSubmit={submit}>
            <label>Current password<input type="password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required /></label>
            <label>New password<input type="password" autoComplete="new-password" minLength={6} value={newPassword} onChange={(event) => setNewPassword(event.target.value)} required /></label>
            {message && <p className="dash-settings-message" role="status">{message}</p>}
            <button type="submit" className="dash-btn dash-btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Update password'}</button>
          </form>
        </article>
      </div>
    </div>
  );
}
