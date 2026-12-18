import Icon from './Icon';
import { avatarColor, initials, pretty } from '../../services/api';

const STATUS_TONES = {
  PUBLISHED: 'tone-success', ONGOING: 'tone-info', COMPLETED: 'tone-primary', DRAFT: 'tone-neutral', CANCELLED: 'tone-danger',
  APPROVED: 'tone-success', WAITLISTED: 'tone-warning', PENDING: 'tone-warning', REJECTED: 'tone-danger',
  PRESENT: 'tone-success', LATE: 'tone-warning', ABSENT: 'tone-danger',
};
const STATUS_LABELS = { PUBLISHED: 'Open for registration', APPROVED: 'Confirmed', WAITLISTED: 'Waitlisted' };

export function StatusBadge({ value, label }) {
  if (!value) return null;
  return <span className={`badge ${STATUS_TONES[value] || 'tone-neutral'}`}>{label || STATUS_LABELS[value] || pretty(value)}</span>;
}

export function Avatar({ name, size = '' }) {
  return <span className={`avatar ${size}`} style={{ background: avatarColor(name) }} aria-hidden="true">{initials(name)}</span>;
}

export function Spinner({ large }) {
  return <span className={`spinner ${large ? 'lg' : ''}`} role="status" aria-label="Loading" />;
}

export function Loading({ label = 'Loading…' }) {
  return <div className="empty"><Spinner large /><span>{label}</span></div>;
}

export function EmptyState({ icon = 'info', title, children, action }) {
  return (
    <div className="empty">
      <div className="empty-icon"><Icon name={icon} size={22} /></div>
      {title && <h4>{title}</h4>}
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}

export function Alert({ tone = 'info', children, icon }) {
  if (!children) return null;
  const iconName = icon || { danger: 'alert', success: 'checkCircle', warning: 'alert', info: 'info' }[tone];
  return (
    <div className={`alert tone-${tone}`} role={tone === 'danger' ? 'alert' : 'status'}>
      <Icon name={iconName} size={18} />
      <div className="alert-body">{children}</div>
    </div>
  );
}

export function Stat({ icon, tone = 'tone-primary', value, label }) {
  return (
    <div className="stat">
      <div className={`stat-icon ${tone}`}><Icon name={icon} size={21} /></div>
      <div>
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  );
}

export function DateBlock({ iso }) {
  const d = new Date(iso);
  return (
    <div className="date-block" aria-hidden="true">
      <div className="db-month">{d.toLocaleString(undefined, { month: 'short' })}</div>
      <div className="db-day">{d.getDate()}</div>
    </div>
  );
}

export function Button({ loading, children, className = '', icon, ...props }) {
  return (
    <button type="button" className={`btn ${className}`} disabled={loading || props.disabled} {...props}>
      {loading ? <span className="spinner" /> : icon && <Icon name={icon} size={16} />}
      {children}
    </button>
  );
}
