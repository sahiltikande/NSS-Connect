import { useMemo, useState } from 'react';
import Icon from '../../components/ui/Icon';
import Modal from '../../components/ui/Modal';
import { Alert, Avatar, Button, EmptyState, Loading } from '../../components/ui/Bits';
import { Field, IconInput, PasswordInput } from '../../components/ui/Field';
import { useAuth } from '../../context/AuthContext';
import { useUi } from '../../context/UiContext';
import useApi from '../../hooks/useApi';
import { api, formatDate, ROLE_LABELS } from '../../services/api';

const STAFF_CHOICES = ['STUDENT_HEAD', 'PROGRAM_OFFICER', 'SUPER_ADMIN'];
const ROLE_TONES = { SUPER_ADMIN: 'tone-success', PROGRAM_OFFICER: 'tone-primary', STUDENT_HEAD: 'tone-warning', VOLUNTEER: 'tone-danger', GUEST: 'tone-neutral' };

function CreateStaffModal({ onClose, onCreated }) {
  const [form, setForm] = useState({ email: '', role: 'PROGRAM_OFFICER', password: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const generate = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
    const bytes = crypto.getRandomValues(new Uint32Array(12));
    setForm({ ...form, password: Array.from(bytes, (b) => chars[b % chars.length]).join('') });
  };

  const submit = async (e) => {
    e?.preventDefault();
    setBusy(true);
    setError('');
    try {
      const user = await api('/users', { method: 'POST', body: { ...form, email: form.email.trim() } });
      onCreated(user, form.password);
    } catch (ex) {
      setError(ex.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title="Add a staff account" subtitle="Volunteers sign up themselves; use this for student heads, officers and admins." onClose={onClose}
      footer={<><button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button><Button loading={busy} onClick={submit} icon="userPlus">Create account</Button></>}>
      <form className="stack" onSubmit={submit}>
        {error && <Alert tone="danger">{error}</Alert>}
        <Field label="Email address" required><IconInput icon="mail" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></Field>
        <Field label="Role" required>
          <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
            {STAFF_CHOICES.map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
          </select>
        </Field>
        <Field label="Temporary password" required hint="Share it privately. They can change it on their Profile page.">
          <PasswordInput value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} minLength={8} maxLength={32} required />
        </Field>
        <button type="button" className="link-btn" style={{ justifySelf: 'start' }} onClick={generate}>Generate a strong password</button>
      </form>
    </Modal>
  );
}

function SecretModal({ title, email, password, onClose }) {
  const ui = useUi();
  const copy = async () => {
    try { await navigator.clipboard.writeText(password); ui.success('Password copied.'); } catch { /* clipboard blocked */ }
  };
  return (
    <Modal title={title} onClose={onClose} footer={<button type="button" className="btn" onClick={onClose}>Done</button>}>
      <div className="stack">
        <p>Give these sign-in details to <strong>{email}</strong> privately. The password is shown only once.</p>
        <div className="card row between" style={{ background: 'var(--surface-2)' }}>
          <span className="mono" style={{ fontSize: '1.05rem' }}>{password}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={copy}><Icon name="copy" size={15} /> Copy</button>
        </div>
        <Alert tone="info">Ask them to change it from <strong>My profile → Change password</strong> after signing in.</Alert>
      </div>
    </Modal>
  );
}

export default function UsersPage() {
  const { me, isAdmin } = useAuth();
  const ui = useUi();
  const { data: users, loading, error, reload } = useApi('/users');
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [creating, setCreating] = useState(false);
  const [secret, setSecret] = useState(null);
  const [busy, setBusy] = useState(null);

  const counts = useMemo(() => (users || []).reduce((acc, u) => ({ ...acc, [u.role]: (acc[u.role] || 0) + 1 }), {}), [users]);
  const q = query.trim().toLowerCase();
  const visible = (users || [])
    .filter((u) => !roleFilter || u.role === roleFilter)
    .filter((u) => !q || `${u.email} ${u.displayName || ''}`.toLowerCase().includes(q));

  const act = async (key, fn, message) => {
    setBusy(key);
    try { const r = await fn(); if (message) ui.success(message); reload(); return r; } catch (e) { ui.error(e.message); return null; } finally { setBusy(null); }
  };

  const changeRole = async (u, role) => {
    if (!await ui.confirm({ title: `Make ${u.displayName || u.email} a ${ROLE_LABELS[role]}?`, message: 'Their access changes the next time they load a page. They must sign in through the matching portal.', confirmText: 'Change role' })) return;
    act(`role-${u.id}`, () => api(`/users/${u.id}/role`, { method: 'PATCH', body: { role } }), 'Role updated.');
  };
  const toggleActive = async (u) => {
    if (u.isActive && !await ui.confirm({ title: `Deactivate ${u.displayName || u.email}?`, message: 'They will not be able to sign in until reactivated.', confirmText: 'Deactivate', danger: true })) return;
    act(`active-${u.id}`, () => api(`/users/${u.id}/active?value=${!u.isActive}`, { method: 'PATCH' }), u.isActive ? 'Account deactivated.' : 'Account activated.');
  };
  const resetPassword = async (u) => {
    if (!await ui.confirm({ title: `Reset password for ${u.email}?`, message: 'Their current password will stop working immediately.', confirmText: 'Reset password', danger: true })) return;
    const r = await act(`reset-${u.id}`, () => api(`/users/${u.id}/reset-password`, { method: 'POST' }));
    if (r) setSecret({ title: 'Temporary password', email: r.email, password: r.temporaryPassword });
  };

  return (
    <>
      <div className="page-header">
        <div><h1>Users</h1><p>{isAdmin ? 'Create staff accounts, change roles and reset passwords.' : 'Everyone registered with your NSS unit.'}</p></div>
        {isAdmin && <button type="button" className="btn" onClick={() => setCreating(true)}><Icon name="userPlus" size={16} /> Add staff account</button>}
      </div>

      <div className="toolbar">
        <div className="tabs">
          <button type="button" className={`tab ${!roleFilter ? 'active' : ''}`} onClick={() => setRoleFilter('')}>All <span className="count">{users?.length || 0}</span></button>
          {['VOLUNTEER', 'STUDENT_HEAD', 'PROGRAM_OFFICER', 'SUPER_ADMIN'].map((r) => (
            <button key={r} type="button" className={`tab ${roleFilter === r ? 'active' : ''}`} onClick={() => setRoleFilter(r)}>
              {ROLE_LABELS[r]} <span className="count">{counts[r] || 0}</span>
            </button>
          ))}
        </div>
        <div className="input-group search">
          <Icon name="search" className="input-icon" size={17} />
          <input type="search" placeholder="Search name or email" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search users" />
        </div>
      </div>

      {error && <Alert tone="danger">{error}</Alert>}
      {loading && !users ? <Loading /> : visible.length === 0 ? (
        <div className="card"><EmptyState icon="users" title="No users found" /></div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>User</th><th>Role</th><th className="hide-sm">Joined</th><th>Status</th>{isAdmin && <th style={{ textAlign: 'right' }}>Actions</th>}</tr></thead>
            <tbody>
              {visible.map((u) => {
                const self = u.id === me.userId;
                return (
                  <tr key={u.id}>
                    <td><div className="person"><Avatar name={u.displayName || u.email} size="sm" /><div><strong>{u.displayName || u.email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}{self && ' (you)'}</strong><span>{u.email}</span></div></div></td>
                    <td>
                      {isAdmin && !self ? (
                        <select value={u.role} onChange={(e) => changeRole(u, e.target.value)} disabled={busy === `role-${u.id}`} style={{ width: 'auto' }} aria-label={`Role for ${u.email}`}>
                          {['VOLUNTEER', ...STAFF_CHOICES].map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
                        </select>
                      ) : <span className={`badge no-dot ${ROLE_TONES[u.role]}`}>{ROLE_LABELS[u.role]}</span>}
                    </td>
                    <td className="hide-sm nowrap">{formatDate(u.createdAt)}</td>
                    <td>{u.isActive ? <span className="badge tone-success">Active</span> : <span className="badge tone-neutral">Deactivated</span>}</td>
                    {isAdmin && (
                      <td>
                        {!self && (
                          <div className="actions">
                            <Button className="btn-sm btn-secondary" icon="key" loading={busy === `reset-${u.id}`} onClick={() => resetPassword(u)}>Reset password</Button>
                            <Button className={`btn-sm ${u.isActive ? 'btn-danger-soft' : 'btn-success'}`} loading={busy === `active-${u.id}`} onClick={() => toggleActive(u)}>
                              {u.isActive ? 'Deactivate' : 'Activate'}
                            </Button>
                          </div>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {creating && (
        <CreateStaffModal onClose={() => setCreating(false)}
          onCreated={(user, password) => { setCreating(false); reload(); setSecret({ title: `${ROLE_LABELS[user.role]} account created`, email: user.email, password }); }} />
      )}
      {secret && <SecretModal {...secret} onClose={() => setSecret(null)} />}
    </>
  );
}
