import { useEffect, useMemo, useState } from 'react';
import Icon from '../../components/ui/Icon';
import { DateBlock, EmptyState, Loading, Stat, StatusBadge } from '../../components/ui/Bits';
import { useAuth } from '../../context/AuthContext';
import { api, formatTime, HOURS_GOAL, relativeDay } from '../../services/api';

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

function EventList({ events, empty, onOpen, showMyStatus }) {
  if (events.length === 0) return <EmptyState icon="calendar" title={empty} />;
  return (
    <div className="list">
      {events.map((e) => (
        <div className="list-item" key={e.id}>
          <DateBlock iso={e.startDate} />
          <div className="li-main">
            <strong>{e.title}</strong>
            <span>{relativeDay(e.startDate)} · {formatTime(e.startDate)} · {e.venue}</span>
          </div>
          {showMyStatus ? <StatusBadge value={e.myRegistrationStatus} /> : <StatusBadge value={e.status} label={e.status === 'PUBLISHED' ? 'Open' : e.status === 'ONGOING' ? 'Live' : undefined} />}
          <button type="button" className="btn btn-ghost btn-icon" onClick={() => onOpen(e)} aria-label={`Open ${e.title}`}>
            <Icon name="chevronRight" />
          </button>
        </div>
      ))}
    </div>
  );
}

export default function DashboardPage({ navigate }) {
  const { me, displayName, isStaff, isOfficer, isAdmin, refresh } = useAuth();
  const [events, setEvents] = useState(null);
  const [certificates, setCertificates] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    refresh();
    api('/events').then(setEvents).catch(() => setEvents([]));
    if (!isStaff) {
      api('/certificates/me').then(setCertificates).catch(() => {});
      api('/registrations/me').then(setRegistrations).catch(() => {});
    }
    if (isOfficer) api('/users').then(setUsers).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const now = new Date();
  const upcoming = useMemo(() => (events || [])
    .filter((e) => new Date(e.endDate) >= now && ['PUBLISHED', 'ONGOING'].includes(e.status))
    .sort((a, b) => new Date(a.startDate) - new Date(b.startDate)), [events]); // eslint-disable-line react-hooks/exhaustive-deps

  const openEvent = (e) => navigate(`events/${e.id}`);
  if (events === null) return <Loading />;

  const first = displayName.split(' ')[0];

  if (!isStaff) {
    const p = me.profile || {};
    const hours = Number(p.totalHoursAccumulated || 0);
    const pct = Math.min(100, (hours / HOURS_GOAL) * 100);
    const mine = upcoming.filter((e) => e.myRegistrationStatus);
    const open = upcoming.filter((e) => !e.myRegistrationStatus && e.status === 'PUBLISHED');
    const attended = registrations.filter((r) => r.checkOutTime).length;

    return (
      <>
        <section className="welcome">
          <div>
            <h2>{greeting()}, {first}!</h2>
            <p>{mine.length ? `You have ${mine.length} upcoming event${mine.length > 1 ? 's' : ''}.` : 'Find an event and start earning service hours.'}</p>
          </div>
          <button type="button" className="btn btn-secondary" onClick={() => navigate('events')}>
            <Icon name="calendar" size={16} /> Browse events
          </button>
        </section>

        <section className="stats">
          <Stat icon="clock" tone="tone-primary" value={hours.toFixed(1)} label="Service hours" />
          <Stat icon="star" tone="tone-warning" value={p.totalPointsAccumulated || 0} label="Points earned" />
          <Stat icon="checkCircle" tone="tone-success" value={attended} label="Events attended" />
          <Stat icon="award" tone="tone-danger" value={certificates.length} label="Certificates" />
        </section>

        <section className="card" style={{ marginBottom: 18 }}>
          <div className="card-header">
            <div><h3>Progress to NSS completion</h3><p>{HOURS_GOAL} service hours are needed for the NSS certificate.</p></div>
            <strong>{hours.toFixed(1)} / {HOURS_GOAL} h</strong>
          </div>
          <div className="progress" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
            <span style={{ width: `${pct}%` }} />
          </div>
          <p className="muted small" style={{ marginTop: 8 }}>
            {hours >= HOURS_GOAL ? 'Goal reached. Well done!' : `${(HOURS_GOAL - hours).toFixed(1)} hours to go.`}
          </p>
        </section>

        <div className="dash-grid">
          <section className="card">
            <div className="card-header"><h3>My upcoming events</h3>
              <button type="button" className="link-btn" onClick={() => navigate('activity')}>View my activity</button></div>
            <EventList events={mine} empty="You haven't registered for any upcoming events." onOpen={openEvent} showMyStatus />
          </section>
          <section className="card">
            <div className="card-header"><h3>Open for registration</h3></div>
            <EventList events={open.slice(0, 5)} empty="No events are open right now." onOpen={openEvent} />
          </section>
        </div>
      </>
    );
  }

  const today = upcoming.filter((e) => new Date(e.startDate).toDateString() === now.toDateString() || e.status === 'ONGOING');
  const drafts = (events || []).filter((e) => e.status === 'DRAFT');
  const volunteers = users.filter((u) => u.role === 'VOLUNTEER');

  return (
    <>
      <section className="welcome">
        <div>
          <h2>{greeting()}, {first}!</h2>
          <p>{today.length ? `${today.length} event${today.length > 1 ? 's are' : ' is'} happening today.` : 'No events today.'}</p>
        </div>
        <div className="row">
          <button type="button" className="btn btn-secondary" onClick={() => navigate('attendance')}><Icon name="scan" size={16} /> Attendance desk</button>
          {isOfficer && <button type="button" className="btn btn-secondary" onClick={() => navigate('events/new')}><Icon name="plus" size={16} /> New event</button>}
        </div>
      </section>

      <section className="stats">
        <Stat icon="calendar" tone="tone-primary" value={upcoming.length} label="Upcoming & live events" />
        <Stat icon="users" tone="tone-success" value={upcoming.reduce((n, e) => n + e.approvedCount, 0)} label="Confirmed volunteers" />
        <Stat icon="edit" tone="tone-warning" value={drafts.length} label="Draft events" />
        {isOfficer
          ? <Stat icon="heart" tone="tone-danger" value={volunteers.length} label="Registered volunteers" />
          : <Stat icon="activity" tone="tone-danger" value={today.length} label="Events today" />}
      </section>

      <div className="dash-grid">
        <section className="card">
          <div className="card-header"><h3>Upcoming events</h3>
            <button type="button" className="link-btn" onClick={() => navigate('events')}>All events</button></div>
          <EventList events={upcoming.slice(0, 6)} empty="No upcoming events." onOpen={openEvent} />
        </section>
        <section className="card">
          <div className="card-header"><h3>Needs attention</h3></div>
          {drafts.length === 0 && upcoming.every((e) => e.approvedCount < e.capacity) ? (
            <EmptyState icon="checkCircle" title="All caught up" />
          ) : (
            <div className="list">
              {drafts.map((e) => (
                <div className="list-item" key={e.id}>
                  <div className="li-main"><strong>{e.title}</strong><span>Draft · not visible to volunteers yet</span></div>
                  {isOfficer && <button type="button" className="btn btn-sm btn-secondary" onClick={() => openEvent(e)}>Review</button>}
                </div>
              ))}
              {upcoming.filter((e) => e.approvedCount >= e.capacity).map((e) => (
                <div className="list-item" key={`full-${e.id}`}>
                  <div className="li-main"><strong>{e.title}</strong><span>Full · new sign-ups go to the waitlist</span></div>
                  <button type="button" className="btn btn-sm btn-secondary" onClick={() => openEvent(e)}>View</button>
                </div>
              ))}
            </div>
          )}
          {isAdmin && (
            <button type="button" className="btn btn-secondary btn-block" style={{ marginTop: 14 }} onClick={() => navigate('users')}>
              <Icon name="users" size={16} /> Manage users
            </button>
          )}
        </section>
      </div>
    </>
  );
}
