import { useCallback, useEffect, useMemo, useState } from 'react';
import Icon from '../../components/ui/Icon';
import { Avatar, Button, EmptyState, Loading, Stat, StatusBadge } from '../../components/ui/Bits';
import { useUi } from '../../context/UiContext';
import { api, formatRange, formatTime } from '../../services/api';

/** Event-day screen for staff: find a volunteer and check them in or out with one tap. */
export default function AttendanceDeskPage() {
  const ui = useUi();
  const [events, setEvents] = useState(null);
  const [eventId, setEventId] = useState('');
  const [registrations, setRegistrations] = useState(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [busy, setBusy] = useState(null);

  useEffect(() => {
    api('/events').then((list) => {
      const active = list.filter((e) => ['PUBLISHED', 'ONGOING'].includes(e.status))
        .sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
      setEvents(active);
      const today = active.find((e) => new Date(e.startDate).toDateString() === new Date().toDateString() || e.status === 'ONGOING');
      if (active.length) setEventId(String((today || active[0]).id));
    }).catch((e) => { ui.error(e.message); setEvents([]); });
  }, [ui]);

  const load = useCallback(() => {
    if (!eventId) return;
    api(`/events/${eventId}/registrations`)
      .then((list) => setRegistrations(list.filter((r) => r.status === 'APPROVED')))
      .catch((e) => ui.error(e.message));
  }, [eventId, ui]);

  useEffect(() => { setRegistrations(null); load(); }, [load]);

  const event = events?.find((e) => String(e.id) === eventId);
  const counts = useMemo(() => {
    const list = registrations || [];
    return {
      expected: list.length,
      inside: list.filter((r) => r.checkInTime && !r.checkOutTime).length,
      done: list.filter((r) => r.checkOutTime).length,
      waiting: list.filter((r) => !r.checkInTime).length,
    };
  }, [registrations]);

  const scan = async (r) => {
    setBusy(r.id);
    try {
      const res = await api(`/attendance/scan?eventId=${eventId}&studentUserId=${r.studentUserId}`, { method: 'POST' });
      ui.success(res.scanStatus === 'CHECK_IN_SUCCESS'
        ? `${r.studentName} checked in${res.attendanceStatus === 'LATE' ? ' (late)' : ''}.`
        : `${r.studentName} checked out · ${res.hoursEarned} h awarded.`);
      load();
    } catch (e) {
      ui.error(e.message);
    } finally {
      setBusy(null);
    }
  };

  if (events === null) return <Loading />;

  const q = query.trim().toLowerCase();
  const visible = (registrations || [])
    .filter((r) => filter === 'all' || (filter === 'waiting' && !r.checkInTime) || (filter === 'inside' && r.checkInTime && !r.checkOutTime) || (filter === 'done' && r.checkOutTime))
    .filter((r) => !q || `${r.studentName} ${r.prn}`.toLowerCase().includes(q));

  return (
    <>
      <div className="page-header">
        <div><h1>Attendance desk</h1><p>Check volunteers in when they arrive and out when they leave. Hours are calculated automatically.</p></div>
      </div>

      {events.length === 0 ? (
        <div className="card"><EmptyState icon="calendar" title="No active events">Attendance can be taken for published or ongoing events.</EmptyState></div>
      ) : (
        <>
          <div className="card" style={{ marginBottom: 18 }}>
            <label className="field">
              <span className="label">Event</span>
              <select value={eventId} onChange={(e) => setEventId(e.target.value)}>
                {events.map((e) => <option key={e.id} value={e.id}>{e.title} — {new Date(e.startDate).toLocaleDateString()}</option>)}
              </select>
            </label>
            {event && <p className="muted small" style={{ marginTop: 8 }}><Icon name="pin" size={14} className="" /> {event.venue} · {formatRange(event.startDate, event.endDate)}</p>}
          </div>

          <section className="stats">
            <Stat icon="users" tone="tone-primary" value={counts.expected} label="Confirmed" />
            <Stat icon="clock" tone="tone-warning" value={counts.waiting} label="Not arrived" />
            <Stat icon="activity" tone="tone-info" value={counts.inside} label="On site now" />
            <Stat icon="checkCircle" tone="tone-success" value={counts.done} label="Checked out" />
          </section>

          <div className="toolbar">
            <div className="input-group search">
              <Icon name="search" className="input-icon" size={17} />
              <input type="search" placeholder="Search by name or PRN" value={query} onChange={(e) => setQuery(e.target.value)} autoFocus aria-label="Search volunteers" />
            </div>
            <div className="tabs">
              {[['all', 'All'], ['waiting', 'Not arrived'], ['inside', 'On site'], ['done', 'Done']].map(([id, label]) => (
                <button key={id} type="button" className={`tab ${filter === id ? 'active' : ''}`} onClick={() => setFilter(id)}>{label}</button>
              ))}
            </div>
          </div>

          {registrations === null ? <Loading /> : visible.length === 0 ? (
            <div className="card"><EmptyState icon="users" title={registrations.length ? 'No one matches' : 'No confirmed volunteers yet'} /></div>
          ) : (
            <div className="desk-list">
              {visible.map((r) => (
                <div className="desk-row" key={r.id}>
                  <div className="person"><Avatar name={r.studentName} /><div><strong>{r.studentName}</strong><span>{r.prn}{r.departmentCode ? ` · ${r.departmentCode}` : ''}</span></div></div>
                  <div className="desk-state">
                    {r.checkOutTime ? <>Done · {formatTime(r.checkInTime)} – {formatTime(r.checkOutTime)}</>
                      : r.checkInTime ? <>In since {formatTime(r.checkInTime)} {r.attendanceStatus === 'LATE' && <StatusBadge value="LATE" />}</>
                        : 'Not arrived yet'}
                  </div>
                  {r.checkOutTime ? (
                    <span className="badge tone-success">Completed</span>
                  ) : (
                    <Button className={r.checkInTime ? 'btn-secondary' : 'btn-success'} icon={r.checkInTime ? 'logout' : 'logIn'} loading={busy === r.id} onClick={() => scan(r)}>
                      {r.checkInTime ? 'Check out' : 'Check in'}
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
          <p className="muted small" style={{ marginTop: 16 }}><Icon name="info" size={14} /> Only confirmed volunteers are listed. Approve waitlisted volunteers from the event's Volunteers tab.</p>
        </>
      )}
    </>
  );
}
