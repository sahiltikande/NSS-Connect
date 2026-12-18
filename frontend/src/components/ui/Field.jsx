import { useState } from 'react';
import Icon from './Icon';
import { passwordStrength } from '../../services/api';

/** Label + control + hint/error, consistently laid out. */
export function Field({ label, required, hint, error, children, className = '' }) {
  return (
    <label className={`field ${className}`}>
      {label && <span className="label">{label}{required && <span className="req">*</span>}</span>}
      {children}
      {error ? <span className="error-text">{error}</span> : hint && <span className="hint">{hint}</span>}
    </label>
  );
}

export function IconInput({ icon, ...props }) {
  return (
    <div className="input-group">
      <Icon name={icon} className="input-icon" size={17} />
      <input {...props} />
    </div>
  );
}

const STRENGTH_LABELS = ['Too short', 'Weak', 'Fair', 'Good', 'Strong'];

export function PasswordInput({ showStrength = false, value, ...props }) {
  const [visible, setVisible] = useState(false);
  const score = passwordStrength(value);
  return (
    <>
      <div className="input-group has-action">
        <Icon name="lock" className="input-icon" size={17} />
        <input type={visible ? 'text' : 'password'} value={value} {...props} />
        <button
          type="button" className="input-action" onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'} title={visible ? 'Hide password' : 'Show password'}
        >
          <Icon name={visible ? 'eyeOff' : 'eye'} size={17} />
        </button>
      </div>
      {showStrength && value && (
        <>
          <div className={`strength s${score}`} aria-hidden="true"><i /><i /><i /><i /></div>
          <span className="hint">Strength: {STRENGTH_LABELS[score]}</span>
        </>
      )}
    </>
  );
}
