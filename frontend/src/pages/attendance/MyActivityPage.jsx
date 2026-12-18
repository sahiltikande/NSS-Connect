import Icon from '../../components/ui/Icon';
import { Alert, EmptyState, Loading, StatusBadge } from '../../components/ui/Bits';
import useApi from '../../hooks/useApi';
import { formatDate, formatTime } from '../../services/api';

export default function MyActivityPage({ navigate }) {
  const { data, loading, error } = useApi('/registrations/me');
  return (
    <>
      <div className="page-header">
        <div><h1>My activity</h1><p>Every event you registered for, with your attendance.</p></div>
        <button type="button" className="btn btn-secondary" onClick={() => navigate('events')}><Icon name="calendar" size={16} /> Find events</button>
      </div>
      {error && <Alert tone="danger">{error}</Alert>}
      {loading ? <Loading /> : !data?.length ? (
        <div className="card"><EmptyState icon="activity" title="No activity yet" action={<button type="button" className="btn" onClick={() => navigate('events')}>Browse events</button>}>Register for an event to get started.</EmptyState></div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Event</th><th>Registered</th><th>Status</th><th>Attendance</th><th /></tr></thead>
            <tbody>
              {data.map((r) => (
                <tr key={r.id}>
                  <td><strong>{r.eventTitle}</strong></td>
                  <td className="nowrap">{formatDate(r.registrationDate)}</td>
                  <td><StatusBadge value={r.status} /></td>
                  <td className="small">
                    {r.checkOutTime ? <>Attended {formatTime(r.checkInTime)} – {formatTime(r.checkOutTime)} {r.attendanceStatus === 'LATE' && <StatusBadge value="LATE" />}</>
                      : r.checkInTime ? `Checked in at ${formatTime(r.checkInTime)}` : <span className="muted">—</span>}
                    {r.certificateIssued && <div><span className="badge tone-primary">Certificate ready</span></div>}
                  </td>
                  <td><button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate(`events/${r.eventId}`)}>View <Icon name="chevronRight" size={15} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
