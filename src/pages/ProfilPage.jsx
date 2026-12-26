import { useRef, useState } from 'react';
import { useLocalTable } from '../hooks/useLocalTable';
import ThemeToggle from '../components/common/ThemeToggle';
import { createBackup, restoreBackup } from '../services/backup';
import { notificationsSupported, requestNotificationPermission } from '../services/reminders';

export default function ProfilPage({ theme, onToggle, a11y, setA11y }) {
  const { rows: trips } = useLocalTable('trips');
  const { rows: wishlist } = useLocalTable('wishlist_items');
  const { rows: expenses } = useLocalTable('expenses');
  const fileRef = useRef(null);
  const [perm, setPerm] = useState(notificationsSupported() ? Notification.permission : 'unsupported');

  const enableReminders = async () => setPerm(await requestNotificationPermission());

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
          <h4>Aksesibilitas</h4>
          <p className="muted">Ukuran huruf dan kontras tampilan.</p>
        </div>
        <div className="settings__actions">
          <select
            aria-label="Ukuran huruf"
            value={a11y.fontScale}
            onChange={(e) => setA11y({ ...a11y, fontScale: e.target.value })}
          >
            <option value="normal">Huruf normal</option>
            <option value="large">Huruf besar</option>
            <option value="xlarge">Huruf sangat besar</option>
          </select>
          <label className="check-row">
            <input
              type="checkbox"
              checked={a11y.highContrast}
              onChange={(e) => setA11y({ ...a11y, highContrast: e.target.checked })}
            />
            Kontras tinggi
          </label>
        </div>
      </section>

      <section className="panel settings">
        <div>
          <h4>Pengingat aktivitas</h4>
          <p className="muted">
            Notifikasi 10 menit sebelum aktivitas dimulai. Hanya berjalan saat aplikasi terbuka.
          </p>
        </div>
        {perm === 'granted' && <span className="muted">Aktif</span>}
        {perm === 'denied' && <span className="muted">Diblokir di pengaturan browser</span>}
        {perm === 'unsupported' && <span className="muted">Tidak didukung browser ini</span>}
        {perm === 'default' && <button onClick={enableReminders}>Aktifkan</button>}
      </section>

      <section className="panel settings">
        <div>
          <h4>Cadangan data</h4>
          <p className="muted">Unduh semua data sebagai file JSON, atau pulihkan dari file cadangan.</p>
        </div>
        <div className="settings__actions">
          <button onClick={createBackup}>Cadangkan data</button>
          <button onClick={() => fileRef.current?.click()}>Pulihkan</button>
          <input ref={fileRef} type="file" accept="application/json,.json" onChange={handleRestore} hidden />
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
