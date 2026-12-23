import { useState } from 'react';
import { useTripStore } from '../hooks/useTripStore';
import { useRates } from '../hooks/useRates';
import { useToast } from '../components/common/Toast';
import { formatRange } from '../utils/dateHelpers';
import { exportTripPdf } from '../services/pdfExport';
import ItineraryView from '../components/itinerary/ItineraryView';
import BudgetView from '../components/budget/BudgetView';
import ChecklistView from '../components/checklist/ChecklistView';
import WishlistView from '../components/wishlist/WishlistView';
import RecapView from '../components/recap/RecapView';

const TABS = [
  { key: 'itinerary', label: 'Itinerary' },
  { key: 'budget', label: 'Anggaran' },
  { key: 'checklist', label: 'Checklist' },
  { key: 'wishlist', label: 'Wishlist' },
  { key: 'kenangan', label: 'Kenangan' },
];

export default function TripDetailPage({ tripId, onBack, onDeleted }) {
  const store = useTripStore(tripId);
  const rates = useRates();
  const { notify } = useToast();
  const [tab, setTab] = useState('itinerary');
  const [exporting, setExporting] = useState(false);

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
    const undo = store.deleteTrip();
    notify(`Trip "${trip.destination}" dihapus`, { actionLabel: 'Batalkan', onAction: undo, duration: 6000 });
    onDeleted?.();
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      await exportTripPdf({
        trip,
        days: store.tripDays,
        activitiesOfDay: store.activitiesOfDay,
        expenses: store.expenses,
        checklist: store.checklist,
        wishlist: store.wishlist,
      });
    } catch (err) {
      console.error('Gagal membuat PDF:', err);
      window.alert('Gagal membuat PDF. Cek Console untuk detailnya.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="trip-detail">
      <header className="trip-detail__header">
        <button onClick={onBack}>← Kembali</button>
        <div>
          <h1>{trip.destination}</h1>
          <p>{formatRange(trip.start_date, trip.end_date)}</p>
        </div>
        <div className="trip-detail__actions">
          <button onClick={handleExport} disabled={exporting}>
            {exporting ? 'Membuat PDF...' : 'Export PDF'}
          </button>
          <button className="danger" onClick={handleDelete}>Hapus trip</button>
        </div>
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
      {tab === 'kenangan' && (
        <RecapView
          trip={trip}
          days={store.tripDays}
          updateTrip={store.updateTrip}
          updateDay={store.updateDay}
        />
      )}
    </div>
  );
}
