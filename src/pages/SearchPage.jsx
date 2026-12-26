import { useState } from 'react';
import { useLocalTable } from '../hooks/useLocalTable';
import RangeSlider from '../components/search/RangeSlider';
import { formatIDR } from '../utils/format';
import { formatRange, daysUntil } from '../utils/dateHelpers';
import { searchTripContent } from '../utils/search';

const TYPE_CHIPS = [
  { key: 'all', label: 'Semua' },
  { key: 'domestic', label: 'Domestik' },
  { key: 'international', label: 'Luar negeri' },
];

const STEP = 500000;
const MIN_CEILING = 10000000;

export default function SearchPage({ onOpenTrip }) {
  const { rows: trips } = useLocalTable('trips');
  const { rows: days } = useLocalTable('trip_days');
  const { rows: activities } = useLocalTable('activities');
  const { rows: expenses } = useLocalTable('expenses');
  const { rows: checklist } = useLocalTable('checklist_items');
  const { rows: wishlist } = useLocalTable('wishlist_items');

  const [query, setQuery] = useState('');
  const [type, setType] = useState('all');
  const [range, setRange] = useState(null);

  const top = Math.max(0, ...trips.map((t) => Number(t.budget_total) || 0));
  const maxBudget = Math.max(MIN_CEILING, Math.ceil(top / STEP) * STEP);
  const [lo, hi] = range ?? [0, maxBudget];

  const contentHits = searchTripContent(query, { trips, days, activities, expenses, checklist, wishlist });

  const results = trips
    .filter((t) => {
      const q = query.trim().toLowerCase();
      if (q && !`${t.destination} ${t.name || ''}`.toLowerCase().includes(q)) return false;
      if (type !== 'all' && t.trip_type !== type) return false;
      if (t.budget_total != null && t.budget_total !== '') {
        const b = Number(t.budget_total);
        if (b < lo || b > hi) return false;
      }
      return true;
    })
    .sort((a, b) => a.start_date.localeCompare(b.start_date));

  const resetFilters = () => {
    setQuery('');
    setType('all');
    setRange(null);
  };

  return (
    <div className="page">
      <header className="page-header">
        <h1>Cari</h1>
        <p>Cari destinasi, aktivitas, pengeluaran, atau catatan</p>
      </header>

      <div className="search-field">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" width="18" height="18" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          aria-label="Cari"
          placeholder="Cari destinasi, aktivitas, atau catatan"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {query.trim().length >= 2 && (
        <section className="panel">
          <div className="panel__head">
            <h4>Isi trip</h4>
            <span className="muted">{contentHits.length} hasil</span>
          </div>
          {contentHits.length === 0 ? (
            <p className="muted">Tidak ada isi trip yang cocok.</p>
          ) : (
            <ul className="result-list">
              {contentHits.map((r, i) => (
                <li key={`${r.type}-${i}`}>
                  <button className="content-hit" onClick={() => onOpenTrip(r.tripId)}>
                    <span className="muted">{r.type} · {r.tripName}</span>
                    <strong>{r.label}</strong>
                    {r.sub && <small>{r.sub}</small>}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <div className="chips">
        {TYPE_CHIPS.map((c) => (
          <button key={c.key} className={type === c.key ? 'active' : ''} onClick={() => setType(c.key)}>
            {c.label}
          </button>
        ))}
      </div>

      <section className="panel">
        <div className="panel__head">
          <h4>Rentang anggaran</h4>
          <button className="link-btn" onClick={() => setRange(null)}>Reset</button>
        </div>
        <RangeSlider min={0} max={maxBudget} step={STEP} value={[lo, hi]} onChange={setRange} format={formatIDR} />
        <p className="muted">Trip tanpa anggaran selalu ditampilkan.</p>
      </section>

      <section className="panel">
        <div className="panel__head">
          <h4>Trip</h4>
          <span className="muted">{results.length} trip</span>
        </div>

        {results.length === 0 ? (
          <div className="empty">
            <p>Tidak ada trip yang cocok.</p>
            <button onClick={resetFilters}>Reset filter</button>
          </div>
        ) : (
          <ul className="result-list">
            {results.map((t) => (
              <li key={t.id}>
                <button className="result-row" onClick={() => onOpenTrip(t.id)}>
                  <span className="result-row__flag">{t.trip_type === 'international' ? '🌏' : '🇮🇩'}</span>
                  <span className="result-row__body">
                    <strong>{t.destination}</strong>
                    <span className="muted">{formatRange(t.start_date, t.end_date)}</span>
                  </span>
                  <span className="result-row__meta">
                    {t.budget_total ? formatIDR(t.budget_total) : '—'}
                    <span className="muted">
                      {daysUntil(t.start_date) > 0 ? `${daysUntil(t.start_date)} hari lagi` : ''}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
