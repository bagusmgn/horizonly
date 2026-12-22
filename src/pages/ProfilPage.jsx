import { useRef } from 'react';
import { useLocalTable } from '../hooks/useLocalTable';
import ThemeToggle from '../components/common/ThemeToggle';
import { createBackup, restoreBackup } from '../services/backup';

export default function ProfilPage({ theme, onToggle }) {
  const { rows: trips } = useLocalTable('trips');
  const { rows: wishlist } = useLocalTable('wishlist_items');
  const { rows: expenses } = useLocalTable('expenses');
  const fileRef = useRef(null);

  const handleReset = () => {
    if (!window.confirm('Hapus semua trip, favorit, dan pengeluaran?')) return;
    Object.keys(localStorage)
      .filter((k) => k.startsWith('tripplanner:') && k !== 'tripplanner:theme' && k !== 'tripplanner:rates')
      .forEach((k) => localStorage.removeItem(k));
    window.location.reload();
  };

  const handleRestore = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!window.confirm('Pulihkan cadangan? Data trip yang ada sekarang akan diganti.')) return;
    try {
      await restoreBackup(file);
      window.location.reload();
    } catch (err) {
      window.alert(err.message || 'Gagal memulihkan cadangan.');
    }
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
          <h4>Cadangan data</h4>
          <p className="muted">Unduh semua data sebagai file JSON, atau pulihkan dari file cadangan.</p>
        </div>
        <div className="settings__actions">
          <button onClick={createBackup}>Cadangkan data</button>
          <button onClick={() => fileRef.current?.click()}>Pulihkan</button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            onChange={handleRestore}
            hidden
          />
        </div>
      </section>

      <section className="panel settings">
        <div>
          <h4>Hapus data</h4>
          <p className="muted">Semua data di browser ini akan dihapus permanen. Cadangkan dulu jika perlu.</p>
        </div>
        <button className="danger" onClick={handleReset}>Hapus semua data</button>
      </section>
    </div>
  );
}
