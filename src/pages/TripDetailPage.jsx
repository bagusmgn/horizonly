import { useState } from 'react';
import { useTripStore } from '../hooks/useTripStore';
import { useRates } from '../hooks/useRates';
import { formatRange } from '../utils/dateHelpers';
import ItineraryView from '../components/itinerary/ItineraryView';
import BudgetView from '../components/budget/BudgetView';
import ChecklistView from '../components/checklist/ChecklistView';
import WishlistView from '../components/wishlist/WishlistView';

const TABS = [
  { key: 'itinerary', label: 'Itinerary' },
  { key: 'budget', label: 'Anggaran' },
  { key: 'checklist', label: 'Checklist' },
  { key: 'wishlist', label: 'Wishlist' },
];

export default function TripDetailPage({ tripId, onBack, onDeleted }) {
  const store = useTripStore(tripId);
  const rates = useRates();
  const [tab, setTab] = useState('itinerary');

  if (!store.trip) {
    return (
      <div className="page">
        <div className="empty panel">
          <p>Trip tidak ditemukan.</p>
          <button onClick={onBack}>← Kembali ke beranda</button>
        </div>
      </div>
    );
  }

  const { trip } = store;

  const handleDelete = () => {
    if (!window.confirm(`Hapus trip "${trip.destination}" beserta seluruh datanya?`)) return;
    store.deleteTrip();
    onDeleted?.();
  };

  return (
    <div className="trip-detail">
      <header className="trip-detail__header">
        <button onClick={onBack}>← Kembali</button>
        <div>
          <h1>{trip.destination}</h1>
          <p>{formatRange(trip.start_date, trip.end_date)}</p>
        </div>
        <button className="danger" onClick={handleDelete}>Hapus trip</button>
      </header>

      <nav className="trip-detail__tabs">
        {TABS.map((t) => (
          <button key={t.key} className={tab === t.key ? 'active' : ''} onClick={() => setTab(t.key)}>
            {t.label}
          </button>
        ))}
      </nav>

      {tab === 'itinerary' && (
        <ItineraryView
          days={store.tripDays}
          activitiesOfDay={store.activitiesOfDay}
          onAdd={store.addActivity}
          onUpdate={store.updateActivity}
          onRemove={store.removeActivity}
          onMove={store.moveActivity}
        />
      )}
      {tab === 'budget' && (
        <BudgetView trip={trip} expenses={store.expenses} expensesTable={store.expensesTable} rates={rates} />
      )}
      {tab === 'checklist' && (
        <ChecklistView items={store.checklist} table={store.checklistTable} tripId={tripId} />
      )}
      {tab === 'wishlist' && (
        <WishlistView items={store.wishlist} table={store.wishlistTable} tripId={tripId} />
      )}
    </div>
  );
}
