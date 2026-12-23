import { useLocalTable } from '../../hooks/useLocalTable';
import { todayLocal } from '../../utils/dateHelpers';
import { mapsUrl } from '../../utils/maps';
import { toMin } from '../../utils/timeUtils';

export default function TodayPanel() {
  const { rows: trips } = useLocalTable('trips');
  const { rows: days } = useLocalTable('trip_days');
  const { rows: acts, update } = useLocalTable('activities');

  const today = todayLocal();
  const todayDays = days.filter((d) => d.date === today);

  const items = todayDays
    .flatMap((d) => {
      const trip = trips.find((t) => t.id === d.trip_id);
      return acts.filter((a) => a.day_id === d.id).map((a) => ({ ...a, trip }));
    })
    .sort((a, b) => (toMin(a.start_time) ?? 9999) - (toMin(b.start_time) ?? 9999));

  return (
    <section className="panel today">
      <div className="panel__head">
        <h4>Hari ini</h4>
        <span className="muted">{items.filter((i) => i.done).length}/{items.length} selesai</span>
      </div>

      {items.length === 0 ? (
        <p className="muted">Tidak ada aktivitas terjadwal hari ini.</p>
      ) : (
        <ul className="check-list">
          {items.map((it) => (
            <li key={it.id} className={it.done ? 'done' : ''}>
              <label>
                <input type="checkbox" checked={!!it.done} onChange={() => update(it.id, { done: !it.done })} />
                <span>
                  <strong>{it.start_time || '--:--'} · {it.title}</strong>
                  {it.trip && <span className="muted"> · {it.trip.destination}</span>}
                </span>
              </label>
              <a className="map-link" href={mapsUrl(it.location, it.lat, it.lng)} target="_blank" rel="noreferrer">
                Maps
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
