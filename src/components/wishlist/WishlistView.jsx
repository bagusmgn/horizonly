import { useState } from 'react';

const TYPES = [
  { key: 'place', label: 'Tempat' },
  { key: 'food', label: 'Makanan' },
  { key: 'hotel', label: 'Hotel' },
  { key: 'other', label: 'Lainnya' },
];

export default function WishlistView({ items, table, tripId }) {
  const [form, setForm] = useState({ type: 'place', name: '', link: '' });

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    table.create({ trip_id: tripId, ...form, name: form.name.trim(), is_done: false });
    setForm({ type: form.type, name: '', link: '' });
  };

  const pending = items.filter((i) => !i.is_done);
  const scheduled = items.filter((i) => i.is_done);

  const renderItem = (item) => (
    <li key={item.id} className={item.is_done ? 'done' : ''}>
      <label>
        <input
          type="checkbox"
          checked={item.is_done}
          onChange={() => table.update(item.id, { is_done: !item.is_done })}
        />
        <span className="muted">{TYPES.find((t) => t.key === item.type)?.label} · </span>
        {item.link ? <a href={item.link} target="_blank" rel="noreferrer">{item.name}</a> : item.name}
      </label>
      <button className="icon-btn" onClick={() => table.remove(item.id)}>×</button>
    </li>
  );

  return (
    <div className="wishlist">
      <form className="inline-form" onSubmit={handleAdd}>
        <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
          {TYPES.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
        </select>
        <input placeholder="Nama" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input placeholder="Link (opsional)" value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} />
        <button type="submit">Tambah</button>
      </form>

      <h4>Belum dijadwalkan ({pending.length})</h4>
      <ul className="check-list">{pending.map(renderItem)}</ul>

      <h4>Sudah dijadwalkan ({scheduled.length})</h4>
      <ul className="check-list">{scheduled.map(renderItem)}</ul>
    </div>
  );
}
