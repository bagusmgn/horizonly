import { useLocalTable } from '../hooks/useLocalTable';
import ThemeToggle from '../components/common/ThemeToggle';

export default function ProfilPage({ theme, onToggle }) {
  const { rows: trips } = useLocalTable('trips');
  const { rows: wishlist } = useLocalTable('wishlist_items');
  const { rows: expenses } = useLocalTable('expenses');

  const handleReset = () => {
    if (!window.confirm('Hapus semua trip, favorit, dan pengeluaran?')) return;
    Object.keys(localStorage)
      .filter((k) => k.startsWith('tripplanner:') && k !== 'tripplanner:theme' && k !== 'tripplanner:rates')
      .forEach((k) => localStorage.removeItem(k));
    window.location.reload();
  };

  return (
    <div className="page">
      <header className="page-header profile-head">
        <div className="avatar">T</div>
        <div>
          <h1>Traveler</h1>
          <p>Penjelajah domestik dan dunia</p>
        </div>
      </header>

      <section className="stats">
        <div className="stat"><strong>{trips.length}</strong><span>Trip</span></div>
        <div className="stat"><strong>{wishlist.length}</strong><span>Favorit</span></div>
        <div className="stat"><strong>{expenses.length}</strong><span>Pengeluaran</span></div>
      </section>

      <section className="panel settings">
        <div>
          <h4>Tampilan</h4>
          <p className="muted">Pilih tema terang atau gelap.</p>
        </div>
        <ThemeToggle theme={theme} onToggle={onToggle} />
      </section>

      <section className="panel settings">
        <div>
          <h4>Data</h4>
          <p className="muted">Semua data tersimpan di browser ini.</p>
        </div>
        <button className="danger" onClick={handleReset}>Hapus semua data</button>
      </section>
    </div>
  );
}
