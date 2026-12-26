import { useState } from 'react';
import { formatDayLabel } from '../../utils/dateHelpers';
import { mapsUrl } from '../../utils/maps';
import { findConflicts, durationMin, formatDuration, paceLabel } from '../../utils/timeUtils';
import { useToast } from '../common/Toast';
import LocationInput from './LocationInput';

export default function ItineraryView({ days, activitiesOfDay, onAdd, onUpdate, onRemove, onMove }) {
  if (days.length === 0) return <p className="empty">Trip ini belum punya hari.</p>;

  return (
    <div className="itinerary">
      {days.map((day) => (
        <DayColumn
          key={day.id}
          day={day}
          allDays={days}
          activities={activitiesOfDay(day.id)}
          onAdd={onAdd}
          onUpdate={onUpdate}
          onRemove={onRemove}
          onMove={onMove}
        />
      ))}
    </div>
  );
}

function DayColumn({ day, allDays, activities, onAdd, onUpdate, onRemove, onMove }) {
  // mode: null | 'new' | id aktivitas yang sedang diedit
  const [mode, setMode] = useState(null);
  const { notify } = useToast();

  const conflicts = findConflicts(activities);
  const total = activities.reduce((sum, a) => sum + durationMin(a), 0);
  const pace = paceLabel(total);
  const otherDays = allDays.filter((d) => d.id !== day.id);

  const handleDropOnColumn = (e) => {
    e.preventDefault();
    const dragId = e.dataTransfer.getData('text/plain');
    if (!dragId) return;
    const others = activities.filter((a) => a.id !== dragId);
    onMove(dragId, day.id, others.length);
  };

  const handleDropOnItem = (e, target) => {
    e.preventDefault();
    e.stopPropagation();
    const dragId = e.dataTransfer.getData('text/plain');
    if (!dragId || dragId === target.id) return;
    const others = activities.filter((a) => a.id !== dragId);
    const index = others.findIndex((a) => a.id === target.id);
    onMove(dragId, day.id, index);
  };

  return (
    <section className="day-column" onDragOver={(e) => e.preventDefault()} onDrop={handleDropOnColumn}>
      <header className="day-column__header">
        <h3>Hari {day.day_no}</h3>
        <span>{formatDayLabel(day.date)}</span>
      </header>

      {activities.length > 0 && (
        <p className="day-total">
          Total {formatDuration(total)} ·{' '}
          <span className={pace.tone === 'warn' ? 'danger-text' : ''}>{pace.label}</span>
          {conflicts.size > 0 && <span className="danger-text"> · {conflicts.size} bentrok</span>}
        </p>
      )}

      {activities.length === 0 && mode !== 'new' && <p className="empty">Belum ada aktivitas.</p>}

      {activities.map((a, i) =>
        mode === a.id ? (
          <ActivityForm
            key={a.id}
            initial={a}
            submitLabel="Simpan perubahan"
            onCancel={() => setMode(null)}
            onSubmit={(data) => {
              const res = onUpdate(a.id, data);
              setMode(null);
              if (res?.shifted > 0) {
                notify(`Jadwal ${res.shifted} aktivitas berikutnya ikut digeser`, {
                  actionLabel: 'Batalkan',
                  onAction: res.undo,
                });
              }
            }}
          />
        ) : (
          <ActivityItem
            key={a.id}
            activity={a}
            conflict={conflicts.has(a.id)}
            isFirst={i === 0}
            isLast={i === activities.length - 1}
            otherDays={otherDays}
            onDrop={(e) => handleDropOnItem(e, a)}
            onEdit={() => setMode(a.id)}
            onRemove={onRemove}
            onMoveUp={() => onMove(a.id, day.id, i - 1)}
            onMoveDown={() => onMove(a.id, day.id, i + 1)}
            onMoveToDay={(dayId) => onMove(a.id, dayId, Number.MAX_SAFE_INTEGER)}
          />
        )
      )}

      {mode === 'new' ? (
        <ActivityForm
          submitLabel="Simpan"
          onCancel={() => setMode(null)}
          onSubmit={(data) => {
            onAdd(day.id, data);
            setMode(null);
          }}
        />
      ) : (
        <button className="add-activity" onClick={() => setMode('new')}>+ Aktivitas</button>
      )}
    </section>
  );
}

function ActivityItem({
  activity, conflict, isFirst, isLast, otherDays,
  onDrop, onEdit, onRemove, onMoveUp, onMoveDown, onMoveToDay,
}) {
  const { notify } = useToast();

  const handleRemove = () => {
    const undo = onRemove(activity.id);
    notify(`"${activity.title}" dihapus`, { actionLabel: 'Batalkan', onAction: undo });
  };

  const classes = ['activity'];
  if (conflict) classes.push('activity--conflict');
  if (activity.done) classes.push('activity--done');

  return (
    <article
      className={classes.join(' ')}
      draggable
      onDragStart={(e) => e.dataTransfer.setData('text/plain', activity.id)}
      onDragOver={(e) => e.preventDefault()}
      onDrop={onDrop}
    >
      <div className="activity__time">
        {activity.start_time || '--:--'}
        {activity.end_time && <span> – {activity.end_time}</span>}
      </div>
      <div className="activity__body">
        <strong>
          {activity.title}
          {activity.suggested && <span className="tag">Saran</span>}
        </strong>
        {conflict && <p className="danger-text">⚠ Jadwal bentrok dengan aktivitas lain</p>}
        {activity.location && (
          <p>
            <a className="map-link" href={mapsUrl(activity.location, activity.lat, activity.lng)} target="_blank" rel="noreferrer">
              📍 {activity.location}
            </a>
          </p>
        )}
        {activity.notes && <p className="muted">{activity.notes}</p>}

        <div className="move-row">
          <button className="move-btn" onClick={onMoveUp} disabled={isFirst} aria-label="Naikkan urutan">▲</button>
          <button className="move-btn" onClick={onMoveDown} disabled={isLast} aria-label="Turunkan urutan">▼</button>
          {otherDays.length > 0 && (
            <select
              className="move-select"
              aria-label="Pindah ke hari"
              value=""
              onChange={(e) => e.target.value && onMoveToDay(e.target.value)}
            >
              <option value="">Pindah ke…</option>
              {otherDays.map((d) => (
                <option key={d.id} value={d.id}>Hari {d.day_no}</option>
              ))}
            </select>
          )}
        </div>
      </div>
      <div className="activity__actions">
        <button className="icon-btn" title="Edit" aria-label="Edit aktivitas" onClick={onEdit}>
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
          </svg>
        </button>
        <button className="icon-btn" title="Hapus" aria-label="Hapus aktivitas" onClick={handleRemove}>×</button>
      </div>
    </article>
  );
}

function ActivityForm({ initial, onSubmit, onCancel, submitLabel = 'Simpan' }) {
  const [form, setForm] = useState({
    title: initial?.title ?? '',
    start_time: initial?.start_time ?? '',
    end_time: initial?.end_time ?? '',
    location: initial?.location ?? '',
    lat: initial?.lat ?? null,
    lng: initial?.lng ?? null,
    notes: initial?.notes ?? '',
  });

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    onSubmit({ ...form, title: form.title.trim() });
  };

  return (
    <form className="activity-form" onSubmit={handleSubmit}>
      <input name="title" placeholder="Nama aktivitas" value={form.title} onChange={handleChange} autoFocus />
      <div className="row">
        <input type="time" name="start_time" value={form.start_time} onChange={handleChange} />
        <input type="time" name="end_time" value={form.end_time} onChange={handleChange} />
      </div>
      <LocationInput
        value={form.location}
        onChange={(v) => setForm((f) => ({ ...f, location: v, lat: null, lng: null }))}
        onPick={({ location, lat, lng }) => setForm((f) => ({ ...f, location, lat, lng }))}
      />
      <textarea name="notes" placeholder="Catatan" value={form.notes} onChange={handleChange} />
      <div className="row">
        <button type="submit">{submitLabel}</button>
        <button type="button" onClick={onCancel}>Batal</button>
      </div>
    </form>
  );
}
