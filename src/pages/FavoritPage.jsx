import { useLocalTable } from '../hooks/useLocalTable';
import { formatRange } from '../utils/dateHelpers';

export default function FavoritPage({ onOpenTrip }) {
  const { rows: items, update, remove } = useLocalTable('wishlist_items');
  const { rows: trips } = useLocalTable('trips');

  const groups = trips
    .map((t) => ({ trip: t, items: items.filter((i) => i.trip_id === t.id) }))
    .filter((g) => g.items.length > 0);

  return (
    <div className="page">
      <header className="page-header">
        <h1>Favorit</h1>
        <p>{items.length} tempat tersimpan dari semua trip</p>
      </header>

      {groups.length === 0 ? (
        <div className="empty panel">
          <p>Belum ada favorit.</p>
          <p className="muted">Tambahkan tempat lewat tab Wishlist di detail trip.</p>
        </div>
      ) : (
        groups.map((g) => (
          <section className="panel" key={g.trip.id}>
            <button className="fav-trip" onClick={() => onOpenTrip(g.trip.id)}>
              <span>
                <strong>{g.trip.destination}</strong>
                <span className="muted"> · {formatRange(g.trip.start_date, g.trip.end_date)}</span>
              </span>
              <span className="link-text">Buka →</span>
            </button>
            <ul className="check-list">
              {g.items.map((item) => (
                <li key={item.id} className={item.is_done ? 'done' : ''}>
                  <label>
                    <input
                      type="checkbox"
                      checked={item.is_done}
                      onChange={() => update(item.id, { is_done: !item.is_done })}
                    />
                    <span>{item.name}</span>
                  </label>
                  <button className="icon-btn" title="Hapus" onClick={() => remove(item.id)}>×</button>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}
