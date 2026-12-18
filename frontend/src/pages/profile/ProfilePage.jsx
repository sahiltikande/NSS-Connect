import { useState } from 'react';
import Icon from '../../components/ui/Icon';
import { Alert, Avatar, Button } from '../../components/ui/Bits';
import { Field, PasswordInput } from '../../components/ui/Field';
import { useAuth } from '../../context/AuthContext';
import { useUi } from '../../context/UiContext';
import { api, ACADEMIC_YEARS, BLOOD_GROUPS, formatDate, ROLE_LABELS } from '../../services/api';

function Info({ label, children }) {
  return <div><div className="muted small">{label}</div><div style={{ fontWeight: 600 }}>{children || '—'}</div></div>;
}

function ContactForm({ profile }) {
  const { setMe } = useAuth();
  const ui = useUi();
  const [form, setForm] = useState({
    contactNumber: profile.contactNumber || '', emergencyContactName: profile.emergencyContactName || '',
    emergencyContactPhone: profile.emergencyContactPhone || '', skills: profile.skills || '',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (n) => (e) => setForm({ ...form, [n]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      setMe(await api('/auth/me/profile', { method: 'PUT', body: form }));
      ui.success('Profile updated.');
    } catch (ex) {
      setError(ex.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="stack" onSubmit={save}>
      {error && <Alert tone="danger">{error}</Alert>}
      <div className="grid-2">
        <Field label="Mobile number" required><input type="tel" value={form.contactNumber} onChange={set('contactNumber')} maxLength={15} required /></Field>
        <Field label="Emergency contact name" required><input value={form.emergencyContactName} onChange={set('emergencyContactName')} maxLength={100} required /></Field>
        <Field label="Emergency contact phone" required><input type="tel" value={form.emergencyContactPhone} onChange={set('emergencyContactPhone')} maxLength={15} required /></Field>
        <Field label="Skills" hint="Helps officers match you to events"><input value={form.skills} onChange={set('skills')} /></Field>
      </div>
      <div className="row end"><Button type="submit" loading={busy} icon="check">Save changes</Button></div>
    </form>
  );
}

function PasswordForm() {
  const ui = useUi();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (n) => (e) => setForm({ ...form, [n]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setError('');
    if (form.newPassword.length < 8) return setError('The new password must be at least 8 characters.');
    if (form.newPassword !== form.confirm) return setError('The new passwords do not match.');
    setBusy(true);
    try {
      await api('/auth/change-password', { method: 'POST', body: { currentPassword: form.currentPassword, newPassword: form.newPassword } });
      setForm({ currentPassword: '', newPassword: '', confirm: '' });
      ui.success('Password changed.');
    } catch (ex) {
      setError(ex.message);
    } finally {
      setBusy(false);
    }
    return undefined;
  };

  return (
    <form className="stack" onSubmit={save}>
      {error && <Alert tone="danger">{error}</Alert>}
      <Field label="Current password"><PasswordInput value={form.currentPassword} onChange={set('currentPassword')} autoComplete="current-password" required /></Field>
      <div className="grid-2">
        <Field label="New password" hint="8–32 characters"><PasswordInput showStrength value={form.newPassword} onChange={set('newPassword')} autoComplete="new-password" maxLength={32} required /></Field>
        <Field label="Confirm new password"><PasswordInput value={form.confirm} onChange={set('confirm')} autoComplete="new-password" maxLength={32} required /></Field>
      </div>
      <div className="row end"><Button type="submit" loading={busy} icon="key">Change password</Button></div>
    </form>
  );
}

export default function ProfilePage() {
  const { me, displayName } = useAuth();
  const p = me.profile;
  const year = ACADEMIC_YEARS.find((y) => y.value === p?.academicYear)?.label;
  const blood = BLOOD_GROUPS.find(([v]) => v === p?.bloodGroup)?.[1];

  return (
    <>
      <div className="page-header"><div><h1>My profile</h1><p>Your account details and security settings.</p></div></div>
      <div className="stack">
        <section className="card">
          <div className="row" style={{ gap: 16 }}>
            <Avatar name={displayName} />
            <div style={{ flex: 1 }}>
              <h2>{displayName}</h2>
              <div className="muted">{me.email}</div>
            </div>
            <span className="badge tone-primary">{ROLE_LABELS[me.role]}</span>
          </div>
          {p && (
            <div className="grid-3" style={{ marginTop: 20 }}>
              <Info label="PRN">{p.prn}</Info>
              <Info label="Roll number">{p.rollNumber}</Info>
              <Info label="Department">{p.departmentName}</Info>
              <Info label="Academic year">{year}</Info>
              <Info label="Blood group">{blood}</Info>
              <Info label="Member since">{formatDate(p.createdAt)}</Info>
            </div>
          )}
          {p && <p className="muted small" style={{ marginTop: 14 }}><Icon name="info" size={14} /> To correct your name, PRN or department, contact your Program Officer.</p>}
        </section>

        {p && (
          <section className="card">
            <div className="card-header"><div><h3>Contact & emergency details</h3><p>Kept private; used only by NSS staff during events.</p></div></div>
            <ContactForm profile={p} />
          </section>
        )}

        <section className="card">
          <div className="card-header"><div><h3>Change password</h3><p>Use a password you don't use anywhere else.</p></div></div>
          <PasswordForm />
        </section>
      </div>
    </>
  );
}
