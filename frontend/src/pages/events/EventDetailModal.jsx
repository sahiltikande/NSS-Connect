import { useCallback, useEffect, useState } from 'react';
import Icon from '../../components/ui/Icon';
import Modal from '../../components/ui/Modal';
import { Alert, Avatar, Button, EmptyState, Loading, StatusBadge } from '../../components/ui/Bits';
import { useAuth } from '../../context/AuthContext';
import { useUi } from '../../context/UiContext';
import { api, CATEGORY_COLORS, EVENT_STATUSES, formatRange, formatTime, pretty } from '../../services/api';
import EventFormModal from './EventFormModal';

function Fact({ icon, label, children }) {
  return (
    <div className="fact">
      <span className="fact-icon"><Icon name={icon} size={16} /></span>
      <dl style={{ margin: 0 }}><dt>{label}</dt><dd>{children}</dd></dl>
    </div>
  );
}

function attendanceText(r) {
  if (r.checkOutTime) return `Done · ${formatTime(r.checkInTime)}–${formatTime(r.checkOutTime)}`;
  if (r.checkInTime) return `Checked in ${formatTime(r.checkInTime)}${r.attendanceStatus === 'LATE' ? ' (late)' : ''}`;
  return 'Not checked in';
}

export default function EventDetailModal({ eventId, onClose, onChanged }) {
  const { me, isStaff, isOfficer, refresh } = useAuth();
  const ui = useUi();
  const [event, setEvent] = useState(null);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('details');
  const [registrations, setRegistrations] = useState(null);
  const [busy, setBusy] = useState('');
  const [editing, setEditing] = useState(false);
  const [report, setReport] = useState(null);

  const load = useCallback(async () => {
    try {
      setEvent(await api(`/events/${eventId}`));
      if (isStaff) setRegistrations(await api(`/events/${eventId}/registrations`));
    } catch (e) {
      setError(e.message);
    }
  }, [eventId, isStaff]);

  useEffect(() => { load(); }, [load]);

  const run = async (key, fn, success) => {
    setBusy(key);
    try {
      const result = await fn();
      if (success) ui.success(typeof success === 'function' ? success(result) : success);
      await load();
      onChanged?.();
      return result;
    } catch (e) {
      ui.error(e.message);
      return null;
    } finally {
      setBusy('');
    }
  };

  if (error) {
    return <Modal title="Event" onClose={onClose}><Alert tone="danger">{error}</Alert></Modal>;
  }
  if (!event) return <Modal title="Loading event…" onClose={onClose}><Loading /></Modal>;

  const color = CATEGORY_COLORS[event.category];
  const seatsLeft = Math.max(0, event.capacity - event.approvedCount);
  const canScanSelf = ['PUBLISHED', 'ONGOING'].includes(event.status) && event.myRegistrationStatus === 'APPROVED';

  /* ---------- Volunteer actions ---------- */
  const register = () => run('register', () => api(`/events/${event.id}/registrations`, { method: 'POST' }),
    (r) => (r.status === 'APPROVED' ? "You're registered! See you there." : 'The event is full, so you are on the waitlist. We will confirm you if a seat opens.'));
  const cancel = async () => {
    if (!await ui.confirm({ title: 'Cancel your registration?', message: 'Your seat will go to the next person on the waitlist.', confirmText: 'Cancel registration', cancelText: 'Keep my seat', danger: true })) return;
    run('cancel', () => api(`/events/${event.id}/registrations/me`, { method: 'DELETE' }), 'Your registration was cancelled.');
  };
  const selfScan = () => run('scan', () => api(`/attendance/scan?eventId=${event.id}&studentUserId=${me.userId}`, { method: 'POST' }),
    (r) => (r.scanStatus === 'CHECK_IN_SUCCESS' ? 'You are checked in. Remember to check out when you leave.' : `Checked out. ${r.hoursEarned} hours added to your record.`))
    .then(() => refresh());

  /* ---------- Staff actions ---------- */
  const changeStatus = async (status) => {
    if (status === 'CANCELLED' && !await ui.confirm({ title: 'Cancel this event?', message: 'Volunteers will no longer be able to register or check in.', confirmText: 'Cancel event', danger: true })) return;
    run('status', () => api(`/events/${event.id}/status`, { method: 'PATCH', body: { status } }), `Event is now ${pretty(status).toLowerCase()}.`);
  };
  const decide = async (r, status) => {
    if (status === 'REJECTED' && !await ui.confirm({ title: `Reject ${r.studentName}?`, message: 'They will lose their seat for this event.', confirmText: 'Reject', danger: true })) return;
    run(`decide-${r.id}`, () => api(`/registrations/${r.id}`, { method: 'PATCH', body: { status } }),
      `${r.studentName} ${status === 'APPROVED' ? 'approved' : 'rejected'}.`);
  };
  const scan = (r) => run(`scan-${r.id}`, () => api(`/attendance/scan?eventId=${event.id}&studentUserId=${r.studentUserId}`, { method: 'POST' }),
    (res) => (res.scanStatus === 'CHECK_IN_SUCCESS' ? `${r.studentName} checked in.` : `${r.studentName} checked out · ${res.hoursEarned} h.`));
  const issue = (r) => run(`cert-${r.id}`, () => api(`/certificates?studentId=${r.studentId}&eventId=${event.id}`, { method: 'POST' }),
    `Certificate issued to ${r.studentName}.`);
  const aiReport = async () => {
    setBusy('ai');
    try {
      setReport(await api(`/analytics/ai/event-report/${event.id}`));
    } catch (e) {
      ui.error(e.message);
    } finally {
      setBusy('');
    }
  };

  const regCounts = (registrations || []).reduce((acc, r) => ({ ...acc, [r.status]: (acc[r.status] || 0) + 1 }), {});

  const footer = !isStaff ? (
    <>
      {event.myRegistrationStatus && event.status !== 'COMPLETED' && (
        <Button className="btn-danger-soft" loading={busy === 'cancel'} onClick={cancel}>Cancel registration</Button>
      )}
      {canScanSelf && <Button className="btn-secondary" icon="scan" loading={busy === 'scan'} onClick={selfScan}>Check in / out</Button>}
      {!event.myRegistrationStatus && event.status === 'PUBLISHED' && (
        <Button className="btn-lg" icon="check" loading={busy === 'register'} onClick={register}>
          {seatsLeft > 0 ? 'Register for this event' : 'Join the waitlist'}
        </Button>
      )}
      {!event.myRegistrationStatus && event.status !== 'PUBLISHED' && <span className="muted small">Registration is closed.</span>}
    </>
  ) : isOfficer ? (
    <>
      <label className="row small" style={{ marginRight: 'auto' }}>
        <span className="muted">Status</span>
        <select value={event.status} onChange={(e) => changeStatus(e.target.value)} disabled={busy === 'status'} style={{ width: 'auto' }}>
          {EVENT_STATUSES.map((s) => <option key={s} value={s}>{pretty(s)}</option>)}
        </select>
      </label>
      <Button className="btn-secondary" icon="sparkles" loading={busy === 'ai'} onClick={aiReport}>AI report</Button>
      <Button className="btn-secondary" icon="edit" onClick={() => setEditing(true)}>Edit</Button>
    </>
  ) : null;

  return (
    <>
      <Modal size="xl" title={event.title} onClose={onClose} footer={footer}>
        <div className="row" style={{ marginBottom: 14 }}>
          <StatusBadge value={event.status} />
          {!isStaff && event.myRegistrationStatus && <StatusBadge value={event.myRegistrationStatus} label={`You: ${pretty(event.myRegistrationStatus === 'APPROVED' ? 'confirmed' : event.myRegistrationStatus)}`} />}
          <span className="badge no-dot" style={{ background: `${color}1a`, color }}>{pretty(event.category)}</span>
        </div>

        {isStaff && (
          <div className="tabs" style={{ marginBottom: 16 }}>
            <button type="button" className={`tab ${tab === 'details' ? 'active' : ''}`} onClick={() => setTab('details')}>Details</button>
            <button type="button" className={`tab ${tab === 'volunteers' ? 'active' : ''}`} onClick={() => setTab('volunteers')}>
              Volunteers <span className="count">{registrations?.length ?? 0}</span>
            </button>
          </div>
        )}

        {tab === 'details' && (
          <>
            <p style={{ whiteSpace: 'pre-line' }}>{event.description}</p>
            <div className="facts">
              <Fact icon="calendar" label="When">{formatRange(event.startDate, event.endDate)}</Fact>
              <Fact icon="pin" label="Venue">{event.venue}</Fact>
              <Fact icon="users" label="Seats">{event.approvedCount} / {event.capacity} confirmed{seatsLeft === 0 ? ' · waitlist open' : ''}</Fact>
              <Fact icon="star" label="You earn">{Number(event.allocatedHours)} hours · {event.allocatedPoints} points</Fact>
              {event.requiredSkills && <Fact icon="graduation" label="Useful skills">{event.requiredSkills}</Fact>}
              {isStaff && <Fact icon="user" label="Created by">{event.createdByEmail}</Fact>}
            </div>
            {!isStaff && event.myRegistrationStatus === 'WAITLISTED' && (
              <Alert tone="warning">You are on the waitlist. You will be confirmed automatically if someone cancels.</Alert>
            )}
            {!isStaff && canScanSelf && (
              <Alert tone="info">At the event, tap <strong>Check in / out</strong> when you arrive and again when you leave. Arriving more than 15 minutes late is marked as late.</Alert>
            )}
            {report && (
              <div className="card" style={{ marginTop: 16 }}>
                <div className="card-header"><h3>AI event report</h3></div>
                <div className="stack">
                  {Object.entries(report).map(([k, v]) => (
                    <div key={k}>
                      <h4>{pretty(k.replace(/([A-Z])/g, '_$1'))}</h4>
                      {Array.isArray(v) ? <ul>{v.map((x) => <li key={x}>{x}</li>)}</ul> : <p className="muted">{String(v)}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {tab === 'volunteers' && (
          registrations === null ? <Loading /> : registrations.length === 0 ? (
            <EmptyState icon="users" title="No registrations yet">Volunteers who register will appear here.</EmptyState>
          ) : (
            <>
              <div className="row" style={{ marginBottom: 12 }}>
                {['APPROVED', 'WAITLISTED', 'REJECTED'].map((s) => regCounts[s] ? <StatusBadge key={s} value={s} label={`${regCounts[s]} ${pretty(s).toLowerCase()}`} /> : null)}
              </div>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Volunteer</th><th>Registration</th><th>Attendance</th><th style={{ textAlign: 'right' }}>Actions</th></tr></thead>
                  <tbody>
                    {registrations.map((r) => (
                      <tr key={r.id}>
                        <td><div className="person"><Avatar name={r.studentName} size="sm" /><div><strong>{r.studentName}</strong><span>{r.prn}{r.departmentCode ? ` · ${r.departmentCode}` : ''}</span></div></div></td>
                        <td><StatusBadge value={r.status} /></td>
                        <td className="small">{r.status === 'APPROVED' ? attendanceText(r) : <span className="muted">—</span>}{r.certificateIssued && <div><span className="badge tone-primary">Certificate issued</span></div>}</td>
                        <td>
                          <div className="actions">
                            {isOfficer && r.status !== 'APPROVED' && <Button className="btn-sm btn-success" loading={busy === `decide-${r.id}`} onClick={() => decide(r, 'APPROVED')}>Approve</Button>}
                            {isOfficer && r.status !== 'REJECTED' && <Button className="btn-sm btn-danger-soft" onClick={() => decide(r, 'REJECTED')}>Reject</Button>}
                            {r.status === 'APPROVED' && !r.checkOutTime && ['PUBLISHED', 'ONGOING'].includes(event.status) && (
                              <Button className="btn-sm btn-secondary" loading={busy === `scan-${r.id}`} onClick={() => scan(r)}>{r.checkInTime ? 'Check out' : 'Check in'}</Button>
                            )}
                            {isOfficer && r.checkOutTime && !r.certificateIssued && (
                              <Button className="btn-sm" icon="award" loading={busy === `cert-${r.id}`} onClick={() => issue(r)}>Issue certificate</Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )
        )}
      </Modal>
      {editing && (
        <EventFormModal event={event} onClose={() => setEditing(false)}
          onSaved={() => { setEditing(false); ui.success('Event updated.'); load(); onChanged?.(); }} />
      )}
    </>
  );
}
