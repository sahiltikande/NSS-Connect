import { useState } from 'react';
import Modal from '../../components/ui/Modal';
import { Alert, Button } from '../../components/ui/Bits';
import { Field } from '../../components/ui/Field';
import { api, EVENT_CATEGORIES, pretty } from '../../services/api';

const toLocalInput = (date) => {
  const d = new Date(date);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

function initialForm(event) {
  if (event) {
    return {
      title: event.title, description: event.description, category: event.category, venue: event.venue,
      startDate: toLocalInput(event.startDate), endDate: toLocalInput(event.endDate),
      capacity: event.capacity, allocatedHours: Number(event.allocatedHours), allocatedPoints: event.allocatedPoints,
      requiredSkills: event.requiredSkills || '', publish: event.status !== 'DRAFT',
    };
  }
  const start = new Date(Date.now() + 2 * 24 * 3600 * 1000);
  start.setHours(9, 0, 0, 0);
  return {
    title: '', description: '', category: 'CAMPUS_CLEANLINESS', venue: '',
    startDate: toLocalInput(start), endDate: toLocalInput(start.getTime() + 4 * 3600 * 1000),
    capacity: 30, allocatedHours: 4, allocatedPoints: 10, requiredSkills: '', publish: true,
  };
}

/** Create a new event, or edit an existing one when `event` is given. */
export default function EventFormModal({ event, onClose, onSaved }) {
  const [form, setForm] = useState(() => initialForm(event));
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState('');
  const set = (name) => (e) => setForm({ ...form, [name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Give the event a title.';
    if (!form.description.trim()) e.description = 'Describe what volunteers will do.';
    if (!form.venue.trim()) e.venue = 'Where will it happen?';
    if (!form.startDate) e.startDate = 'Pick a start time.';
    if (!form.endDate || form.endDate <= form.startDate) e.endDate = 'End must be after the start.';
    if (!(Number(form.capacity) >= 1)) e.capacity = 'At least 1 seat.';
    if (!(Number(form.allocatedHours) >= 0 && Number(form.allocatedHours) < 100)) e.allocatedHours = '0–99 hours.';
    if (!(Number(form.allocatedPoints) >= 0)) e.allocatedPoints = '0 or more.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (e) => {
    e?.preventDefault();
    if (!validate()) return;
    setBusy(true);
    setServerError('');
    const body = {
      ...form,
      title: form.title.trim(), venue: form.venue.trim(), description: form.description.trim(),
      startDate: `${form.startDate}:00`, endDate: `${form.endDate}:00`,
      capacity: Number(form.capacity), allocatedHours: Number(form.allocatedHours), allocatedPoints: Number(form.allocatedPoints),
      requiredSkills: form.requiredSkills.trim() || null,
    };
    try {
      const saved = event
        ? await api(`/events/${event.id}`, { method: 'PUT', body })
        : await api('/events', { method: 'POST', body });
      onSaved(saved);
    } catch (ex) {
      setServerError(ex.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      size="lg"
      title={event ? 'Edit event' : 'Create a new event'}
      subtitle={event ? event.title : 'Volunteers see published events and can register right away.'}
      onClose={onClose}
      footer={(
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <Button className="" loading={busy} onClick={submit} icon="check">{event ? 'Save changes' : form.publish ? 'Create & publish' : 'Save as draft'}</Button>
        </>
      )}
    >
      <form onSubmit={submit} className="stack" noValidate>
        {serverError && <Alert tone="danger">{serverError}</Alert>}
        <Field label="Title" required error={errors.title}>
          <input value={form.title} onChange={set('title')} maxLength={200} placeholder="e.g. Beach clean-up drive" aria-invalid={errors.title ? 'true' : undefined} />
        </Field>
        <Field label="Description" required error={errors.description}>
          <textarea value={form.description} onChange={set('description')} rows={3} placeholder="What will volunteers do? What should they bring?" />
        </Field>
        <div className="grid-2">
          <Field label="Category" required>
            <select value={form.category} onChange={set('category')}>
              {EVENT_CATEGORIES.map((c) => <option key={c} value={c}>{pretty(c)}</option>)}
            </select>
          </Field>
          <Field label="Venue" required error={errors.venue}>
            <input value={form.venue} onChange={set('venue')} maxLength={255} placeholder="e.g. Main campus gate" />
          </Field>
          <Field label="Starts" required error={errors.startDate}>
            <input type="datetime-local" value={form.startDate} onChange={set('startDate')} />
          </Field>
          <Field label="Ends" required error={errors.endDate}>
            <input type="datetime-local" value={form.endDate} onChange={set('endDate')} />
          </Field>
        </div>
        <div className="grid-3">
          <Field label="Seats" required error={errors.capacity} hint="Extra sign-ups are waitlisted">
            <input type="number" min={1} value={form.capacity} onChange={set('capacity')} />
          </Field>
          <Field label="Service hours" required error={errors.allocatedHours} hint="Maximum hours awarded">
            <input type="number" min={0} max={99.99} step={0.5} value={form.allocatedHours} onChange={set('allocatedHours')} />
          </Field>
          <Field label="Points" required error={errors.allocatedPoints}>
            <input type="number" min={0} value={form.allocatedPoints} onChange={set('allocatedPoints')} />
          </Field>
        </div>
        <Field label="Useful skills" hint="Optional, e.g. First aid, Photography">
          <input value={form.requiredSkills} onChange={set('requiredSkills')} maxLength={255} />
        </Field>
        {!event && (
          <label className="check">
            <input type="checkbox" checked={form.publish} onChange={set('publish')} />
            Publish now so volunteers can register (otherwise it is saved as a draft)
          </label>
        )}
      </form>
    </Modal>
  );
}
