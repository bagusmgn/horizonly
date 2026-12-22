import { useState } from 'react';

const GROUPS = [
  { key: 'document', label: 'Dokumen' },
  { key: 'packing', label: 'Packing' },
  { key: 'other', label: 'Lainnya' },
];

export default function ChecklistView({ items, table, tripId }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('packing');

  const handleAdd = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    table.create({ trip_id: tripId, category, title: title.trim(), is_done: false });
    setTitle('');
  };

  const done = items.filter((i) => i.is_done).length;

  return (
    <div className="checklist">
      <p className="muted">{done} dari {items.length} selesai</p>

      <form className="inline-form" onSubmit={handleAdd}>
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          {GROUPS.map((g) => <option key={g.key} value={g.key}>{g.label}</option>)}
        </select>
        <input placeholder="Tambah item" value={title} onChange={(e) => setTitle(e.target.value)} />
        <button type="submit">Tambah</button>
      </form>

      {GROUPS.map((g) => {
        const list = items.filter((i) => i.category === g.key);
        if (list.length === 0) return null;
        return (
          <section key={g.key}>
            <h4>{g.label}</h4>
            <ul className="check-list">
              {list.map((item) => (
                <li key={item.id} className={item.is_done ? 'done' : ''}>
                  <label>
                    <input
                      type="checkbox"
                      checked={item.is_done}
                      onChange={() => table.update(item.id, { is_done: !item.is_done })}
                    />
                    {item.title}
                  </label>
                  <button className="icon-btn" onClick={() => table.remove(item.id)}>×</button>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
