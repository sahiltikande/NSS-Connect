import Icon from '../../components/ui/Icon';
import { PORTALS } from '../../services/api';

export default function PortalPicker({ lastPortal, onPick, onSignup, onVerify }) {
  return (
    <>
      <div className="heading">
        <h2>Welcome to NSS Connect</h2>
        <p>Choose how you want to sign in.</p>
      </div>
      <div className="portal-grid">
        {PORTALS.map((p) => (
          <button
            key={p.id} type="button" onClick={() => onPick(p.id)}
            className={`portal-card ${lastPortal === p.id ? 'last-used' : ''}`}
            aria-label={`Sign in as ${p.label}`}
          >
            <span className={`pc-icon ${p.tone}`}><Icon name={p.icon} size={21} /></span>
            <strong>{p.label}</strong>
            <span>{p.blurb}</span>
            <Icon name="chevronRight" className="pc-arrow" />
          </button>
        ))}
      </div>
      <div className="auth-foot stack-sm">
        <span>New volunteer? <button type="button" className="link-btn" onClick={onSignup}>Create your account</button></span>
        <span>Have a certificate to check? <button type="button" className="link-btn" onClick={onVerify}>Verify a certificate</button></span>
      </div>
    </>
  );
}
