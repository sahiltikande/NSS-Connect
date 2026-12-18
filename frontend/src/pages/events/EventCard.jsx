import Icon from '../../components/ui/Icon';
import { DateBlock, StatusBadge } from '../../components/ui/Bits';
import { CATEGORY_COLORS, formatTime, pretty, relativeDay } from '../../services/api';

export default function EventCard({ event: e, onOpen, staff }) {
  const color = CATEGORY_COLORS[e.category];
  const full = e.approvedCount >= e.capacity;
  const pct = Math.min(100, (e.approvedCount / e.capacity) * 100);
  return (
    <button type="button" className="event-card" onClick={() => onOpen(e)}>
      <div className="ec-strip" style={{ background: color }} />
      <div className="ec-body">
        <div className="ec-top">
          <DateBlock iso={e.startDate} />
          <div style={{ minWidth: 0 }}>
            <div className="ec-cat" style={{ color }}>{pretty(e.category)}</div>
            <div className="ec-title">{e.title}</div>
          </div>
        </div>
        <div className="meta">
          <div><Icon name="clock" size={15} /> {relativeDay(e.startDate)}, {formatTime(e.startDate)} – {formatTime(e.endDate)}</div>
          <div><Icon name="pin" size={15} /> {e.venue}</div>
          <div><Icon name="star" size={15} /> {Number(e.allocatedHours)} hours · {e.allocatedPoints} points</div>
        </div>
      </div>
      <div className="ec-foot">
        <div className="seats">
          <div className="progress"><span style={{ width: `${pct}%`, background: full ? 'var(--warning)' : undefined }} /></div>
          <span>{full ? 'Full · waitlist open' : `${e.capacity - e.approvedCount} of ${e.capacity} seats left`}</span>
        </div>
        {!staff && e.myRegistrationStatus ? <StatusBadge value={e.myRegistrationStatus} /> : <StatusBadge value={e.status} />}
      </div>
    </button>
  );
}
