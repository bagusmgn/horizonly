import { useState } from 'react';
import { formatDayLabel } from '../../utils/dateHelpers';

export default function ItineraryView({ days, activitiesOfDay, onAdd, onUpdate, onRemove, onMove }) {
  if (days.length === 0) return <p className="empty">Trip ini belum punya hari.</p>;

  return (
    <div className="itinerary">
      {days.map((day) => (
        <DayColumn
          key={day.id}
          day={day}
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

function DayColumn({ day, activities, onAdd, onUpdate, onRemove, onMove }) {
  const [adding, setAdding] = useState(false);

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
        <span>
          {formatDayLabel(day.date)}
        </span>
      </header>

      {activities.length === 0 && <p className="empty">Belum ada aktivitas.</p>}

      {activities.map((a) => (
        <ActivityItem
          key={a.id}
          activity={a}
          onDrop={(e) => handleDropOnItem(e, a)}
          onRemove={onRemove}
        />
      ))}

      {adding ? (
        <ActivityForm
          onCancel={() => setAdding(false)}
          onSubmit={(data) => {
            onAdd(day.id, data);
            setAdding(false);
          }}
        />
      ) : (
        <button className="add-activity" onClick={() => setAdding(true)}>+ Aktivitas</button>
      )}
    </section>
  );
}

function ActivityItem({ activity, onDrop, onRemove }) {
  return (
    <article
      className="activity"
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
        <strong>{activity.title}</strong>
        {activity.location && <p>{activity.location}</p>}
        {activity.notes && <p className="muted">{activity.notes}</p>}
      </div>
      <button
        className="icon-btn"
        title="Hapus"
        onClick={() => { if (window.confirm('Hapus aktivitas ini?')) onRemove(activity.id); }}
      >
        ×
      </button>
    </article>
  );
}

function ActivityForm({ onSubmit, onCancel }) {
  const [form, setForm] = useState({ title: '', start_time: '', end_time: '', location: '', notes: '' });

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
      <input name="location" placeholder="Lokasi" value={form.location} onChange={handleChange} />
      <textarea name="notes" placeholder="Catatan" value={form.notes} onChange={handleChange} />
      <div className="row">
        <button type="submit">Simpan</button>
        <button type="button" onClick={onCancel}>Batal</button>
      </div>
    </form>
  );
}
