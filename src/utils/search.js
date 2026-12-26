// Mencari di seluruh isi trip: aktivitas, pengeluaran, checklist, favorit, catatan, dan kenangan.
export function searchTripContent(query, { trips, days, activities, expenses, checklist, wishlist }, limit = 30) {
  const q = (query || '').trim().toLowerCase();
  if (q.length < 2) return [];

  const hit = (...fields) => fields.some((f) => f && String(f).toLowerCase().includes(q));
  const tripById = new Map(trips.map((t) => [t.id, t]));
  const dayById = new Map(days.map((d) => [d.id, d]));
  const out = [];

  activities.forEach((a) => {
    const d = dayById.get(a.day_id);
    if (!d || !hit(a.title, a.location, a.notes)) return;
    out.push({ type: 'Aktivitas', label: a.title, sub: `Hari ${d.day_no}${a.location ? ' · ' + a.location : ''}`, tripId: d.trip_id });
  });

  expenses.forEach((e) => {
    if (!hit(e.description)) return;
    out.push({ type: 'Pengeluaran', label: e.description || 'Pengeluaran', sub: `${e.currency} ${e.amount}`, tripId: e.trip_id });
  });

  checklist.forEach((c) => {
    if (!hit(c.title)) return;
    out.push({ type: 'Checklist', label: c.title, sub: c.category || '', tripId: c.trip_id });
  });

  wishlist.forEach((w) => {
    if (!hit(w.name)) return;
    out.push({ type: 'Favorit', label: w.name, sub: w.type || '', tripId: w.trip_id });
  });

  days.forEach((d) => {
    if (!hit(d.note)) return;
    out.push({ type: 'Catatan', label: `Hari ${d.day_no}`, sub: d.note.slice(0, 60), tripId: d.trip_id });
  });

  trips.forEach((t) => {
    if (!hit(t.recap)) return;
    out.push({ type: 'Kenangan', label: t.destination, sub: t.recap.slice(0, 60), tripId: t.id });
  });

  return out
    .filter((r) => tripById.has(r.tripId))
    .slice(0, limit)
    .map((r) => ({ ...r, tripName: tripById.get(r.tripId).destination }));
}
