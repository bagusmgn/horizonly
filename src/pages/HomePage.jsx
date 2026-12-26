import { useState } from 'react';
import { useLocalTable } from '../hooks/useLocalTable';
import { useRates } from '../hooks/useRates';
import { getTripStatus } from '../utils/tripStatus';
import TripCard from '../components/trips/TripCard';
import TodayPanel from '../components/today/TodayPanel';

const TABS = [
  { key: 'planning', label: 'Akan datang' },
  { key: 'ongoing', label: 'Berlangsung' },
  { key: 'done', label: 'Selesai' },
];

export default function HomePage({ onNewTrip, onOpenTrip }) {
  const { rows: trips } = useLocalTable('trips');
  const { rows: expenses } = useLocalTable('expenses');
  const rates = useRates();
  const [tab, setTab] = useState('planning');

  const visible = trips.filter((t) => getTripStatus(t) === tab);

  return (
    <div className="home">
      <header className="home__header">
        <h1>Trip Planner</h1>
        <button onClick={onNewTrip}>+ Trip baru</button>
      </header>

      <TodayPanel />

      <nav className="home__tabs">
        {TABS.map((t) => (
          <button key={t.key} className={tab === t.key ? 'active' : ''} onClick={() => setTab(t.key)}>
            {t.label}
          </button>
        ))}
      </nav>

      {visible.length === 0 ? (
        <div className="empty"><p>Belum ada trip di kategori ini.</p></div>
      ) : (
        <div className="home__grid">
          {visible.map((trip) => (
            <TripCard
              key={trip.id}
              trip={trip}
              expenses={expenses.filter((e) => e.trip_id === trip.id)}
              rates={rates}
              onOpen={onOpenTrip}
            />
          ))}
        </div>
      )}
    </div>
  );
}
