import { useEffect, useState } from 'react';
import Icon from '../../components/ui/Icon';
import Modal from '../../components/ui/Modal';
import { Alert, Button } from '../../components/ui/Bits';
import { Field, IconInput, PasswordInput } from '../../components/ui/Field';
import { useAuth } from '../../context/AuthContext';
import { portalById, IS_DEMO, API_BASE } from '../../services/api';

// Demo accounts exist only in the dev profile (DevDataSeeder); the hint is hidden in production builds.
const DEMO_ACCOUNTS = {
  VOLUNTEER: 'volunteer@nss.local',
  STUDENT_HEAD: 'head@nss.local',
  PROGRAM_OFFICER: 'officer@nss.local',
  ADMIN: 'admin@nss.local',
};
const DEMO_PASSWORD = 'Password@123';

export default function LoginForm({ portalId, onBack, onSwitchPortal, onSignup, initialEmail = '', notice }) {
  const { login, rememberedEmail } = useAuth();
  const portal = portalById(portalId);
  const [email, setEmail] = useState(initialEmail || rememberedEmail);
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [showForgot, setShowForgot] = useState(false);
  const [slow, setSlow] = useState(false);

  // The hosted demo backend sleeps when idle; tell the user why the first sign-in is slow.
  useEffect(() => {
    if (!busy || !API_BASE) return undefined;
    const timer = setTimeout(() => setSlow(true), 4000);
    return () => { clearTimeout(timer); setSlow(false); };
  }, [busy]);

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError({ message: 'Enter your email and password.' });
      return;
    }
    setBusy(true);
    try {
      await login({ email: email.trim(), password, portal: portalId, remember });
    } catch (err) {
      const correct = err.code?.startsWith('WRONG_PORTAL:') ? err.code.split(':')[1] : null;
      setError({ message: err.message, correctPortal: correct });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button type="button" className="back-link" onClick={onBack}><Icon name="arrowLeft" size={16} /> All sign-in options</button>
      <div className="heading">
        <span className={`role-chip ${portal.tone}`}>
          <span className="rc-icon"><Icon name={portal.icon} size={15} /></span>
          {portal.label} sign-in
        </span>
        <h2 style={{ marginTop: 14 }}>Sign in to your account</h2>
        <p>{portal.blurb}</p>
      </div>

      <form className="stack" onSubmit={submit} noValidate>
        {notice && <Alert tone="info">{notice}</Alert>}
        {error && (
          <Alert tone="danger">
            <span>{error.message}</span>
            {error.correctPortal && (
              <span>
                <button type="button" className="link-btn" onClick={() => onSwitchPortal(error.correctPortal, email)}>
                  Switch to {portalById(error.correctPortal)?.label} sign-in →
                </button>
              </span>
            )}
          </Alert>
        )}

        <Field label="Email address">
          <IconInput
            icon="mail" type="email" autoComplete="username" placeholder="you@college.edu"
            value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus={!email}
          />
        </Field>

        <Field label="Password">
          <PasswordInput
            autoComplete="current-password" placeholder="Your password"
            value={password} onChange={(e) => setPassword(e.target.value)} required autoFocus={Boolean(email)}
          />
        </Field>

        <div className="row between">
          <label className="check">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
            Keep me signed in
          </label>
          <button type="button" className="link-btn" onClick={() => setShowForgot(true)}>Forgot password?</button>
        </div>

        <Button type="submit" className="btn-lg btn-block" loading={busy} icon="logIn">
          {busy ? 'Signing in…' : `Sign in as ${portal.label}`}
        </Button>
        {slow && <p className="muted" role="status" style={{ fontSize: '0.85rem', textAlign: 'center', margin: 0 }}>Waking up the demo server. The first sign-in can take up to a minute.</p>}
      </form>

      {portalId === 'VOLUNTEER' ? (
        <p className="auth-foot">New to NSS? <button type="button" className="link-btn" onClick={onSignup}>Create a volunteer account</button></p>
      ) : (
        <p className="auth-foot">Staff accounts are created by the NSS Admin.</p>
      )}

      {IS_DEMO && (
        <div className="demo-box">
          <span>Demo: <span className="mono">{DEMO_ACCOUNTS[portalId]}</span> / <span className="mono">{DEMO_PASSWORD}</span></span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => { setEmail(DEMO_ACCOUNTS[portalId]); setPassword(DEMO_PASSWORD); }}>
            Fill in
          </button>
        </div>
      )}

      {showForgot && (
        <Modal title="Forgot your password?" onClose={() => setShowForgot(false)}
          footer={<button type="button" className="btn" onClick={() => setShowForgot(false)}>Got it</button>}>
          <div className="stack">
            <p>{portal.forgot}</p>
            <p className="muted small">For your security, NSS Connect does not send passwords by email.</p>
          </div>
        </Modal>
      )}
    </>
  );
}
