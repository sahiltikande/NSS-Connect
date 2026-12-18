import { useMemo, useState } from 'react';
import Icon from '../../components/ui/Icon';
import { Alert, EmptyState, Loading } from '../../components/ui/Bits';
import { useAuth } from '../../context/AuthContext';
import { useUi } from '../../context/UiContext';
import useApi from '../../hooks/useApi';
import { EVENT_CATEGORIES, pretty } from '../../services/api';
import EventCard from './EventCard';
import EventDetailModal from './EventDetailModal';
import EventFormModal from './EventFormModal';

const isPast = (e) => new Date(e.endDate) < new Date() || ['COMPLETED', 'CANCELLED'].includes(e.status);

export default function EventsPage({ param, navigate }) {
  const { isStaff, isOfficer } = useAuth();
  const ui = useUi();
  const { data: events, loading, error, reload } = useApi('/events');
  const [tab, setTab] = useState(isStaff ? 'upcoming' : 'open');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');

  const tabs = useMemo(() => {
    const list = events || [];
    return isStaff
      ? [
        { id: 'upcoming', label: 'Upcoming', items: list.filter((e) => !isPast(e) && e.status !== 'DRAFT') },
        { id: 'drafts', label: 'Drafts', items: list.filter((e) => e.status === 'DRAFT') },
        { id: 'past', label: 'Past', items: list.filter((e) => isPast(e) && e.status !== 'DRAFT') },
        { id: 'all', label: 'All', items: list },
      ]
      : [
        { id: 'open', label: 'Open', items: list.filter((e) => e.status === 'PUBLISHED' && !isPast(e)) },
        { id: 'mine', label: 'My events', items: list.filter((e) => e.myRegistrationStatus && !isPast(e)) },
        { id: 'past', label: 'Past', items: list.filter(isPast) },
      ];
  }, [events, isStaff]);

  const current = tabs.find((t) => t.id === tab) || tabs[0];
  const q = query.trim().toLowerCase();
  const visible = current.items
    .filter((e) => !category || e.category === category)
    .filter((e) => !q || `${e.title} ${e.venue} ${e.description}`.toLowerCase().includes(q))
    .sort((a, b) => (tab === 'past' ? new Date(b.startDate) - new Date(a.startDate) : new Date(a.startDate) - new Date(b.startDate)));

  const creating = param === 'new';
  const openId = param && param !== 'new' ? Number(param) : null;

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Events</h1>
          <p>{isStaff ? 'Plan events, manage volunteers and record attendance.' : 'Find events near you and register in one tap.'}</p>
        </div>
        {isOfficer && <button type="button" className="btn" onClick={() => navigate('events/new')}><Icon name="plus" size={16} /> New event</button>}
      </div>

      <div className="toolbar">
        <div className="tabs" role="tablist">
          {tabs.map((t) => (
            <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} className={`tab ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
              {t.label} <span className="count">{t.items.length}</span>
            </button>
          ))}
        </div>
        <div className="input-group search">
          <Icon name="search" className="input-icon" size={17} />
          <input type="search" placeholder="Search events" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search events" />
        </div>
        <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category">
          <option value="">All categories</option>
          {EVENT_CATEGORIES.map((c) => <option key={c} value={c}>{pretty(c)}</option>)}
        </select>
      </div>

      {error && <Alert tone="danger">{error}</Alert>}
      {loading && !events ? <Loading /> : visible.length === 0 ? (
        <div className="card">
          <EmptyState icon="calendar" title={q || category ? 'No events match your search' : 'Nothing here yet'}
            action={isOfficer && !q && !category && <button type="button" className="btn" onClick={() => navigate('events/new')}><Icon name="plus" size={16} /> Create an event</button>}>
            {!isStaff && tab === 'mine' ? 'Events you register for will show up here.' : q || category ? 'Try a different search or category.' : ''}
          </EmptyState>
        </div>
      ) : (
        <div className="event-grid">
          {visible.map((e) => <EventCard key={e.id} event={e} staff={isStaff} onOpen={() => navigate(`events/${e.id}`)} />)}
        </div>
      )}

      {openId && <EventDetailModal eventId={openId} onClose={() => navigate('events')} onChanged={reload} />}
      {creating && isOfficer && (
        <EventFormModal
          onClose={() => navigate('events')}
          onSaved={(saved) => { ui.success(saved.status === 'DRAFT' ? 'Draft saved.' : 'Event published.'); reload(); navigate(`events/${saved.id}`); }}
        />
      )}
    </>
  );
}
