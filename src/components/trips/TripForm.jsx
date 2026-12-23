import { useState } from 'react';
import { useLocalTable } from '../../hooks/useLocalTable';
import { buildTripDays } from '../../utils/dateHelpers';
import { generateItinerary } from '../../utils/itineraryTemplates';
import MoneyInput from '../common/MoneyInput';

const INITIAL = {
  name: '',
  destination: '',
  trip_type: 'domestic',
  start_date: '',
  end_date: '',
  currency: 'IDR',
  budget_total: '',
  pace: 'seimbang',
  suggest: true,
};

export default function TripForm({ onSaved, onCancel }) {
  const [form, setForm] = useState(INITIAL);
  const trips = useLocalTable('trips');
  const tripDays = useLocalTable('trip_days');
  const activities = useLocalTable('activities');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.destination || !form.start_date || !form.end_date) return;
    if (form.end_date < form.start_date) return;

    const { suggest, ...tripData } = form;
    const budget = form.budget_total ? Number(form.budget_total) : null;
    const trip = trips.create({ ...tripData, budget_total: budget });

    const dayRows = buildTripDays(form.start_date, form.end_date).map((d) =>
      tripDays.create({ trip_id: trip.id, ...d })
    );

    if (suggest) {
      const plan = generateItinerary(form.destination, dayRows.length, {
        pace: form.pace,
        currency: form.currency,
        budget,
      });
      dayRows.forEach((day, i) => {
        plan[i].forEach((a, idx) => {
          activities.create({ day_id: day.id, sort_order: idx, suggested: true, ...a });
        });
      });
    }

    setForm(INITIAL);
    onSaved?.(trip.id);
  };

  return (
    <form className="trip-form" onSubmit={handleSubmit}>
      <h2>Trip baru</h2>
      <input name="name" placeholder="Nama trip" value={form.name} onChange={handleChange} />
      <input name="destination" placeholder="Tujuan (mis. Kyoto, Jepang)" value={form.destination} onChange={handleChange} required />
      <select name="trip_type" value={form.trip_type} onChange={handleChange}>
        <option value="domestic">Domestik</option>
        <option value="international">Luar negeri</option>
      </select>
      <label>Mulai <input type="date" name="start_date" value={form.start_date} onChange={handleChange} required /></label>
      <label>Selesai <input type="date" name="end_date" value={form.end_date} onChange={handleChange} required /></label>
      <select name="currency" value={form.currency} onChange={handleChange}>
        <option value="IDR">IDR</option>
        <option value="JPY">JPY</option>
        <option value="USD">USD</option>
        <option value="EUR">EUR</option>
        <option value="SGD">SGD</option>
      </select>
      <MoneyInput
        name="budget_total"
        placeholder="Estimasi anggaran"
        value={form.budget_total}
        onChange={(digits) => setForm((f) => ({ ...f, budget_total: digits }))}
      />
      <label>
        Gaya perjalanan
        <select name="pace" value={form.pace} onChange={handleChange}>
          <option value="santai">Santai (sekitar 2 aktivitas per hari)</option>
          <option value="seimbang">Seimbang (sekitar 3 aktivitas per hari)</option>
          <option value="padat">Padat (sekitar 4 aktivitas per hari)</option>
        </select>
      </label>
      <label className="check-row">
        <input
          type="checkbox"
          name="suggest"
          checked={form.suggest}
          onChange={(e) => setForm((f) => ({ ...f, suggest: e.target.checked }))}
        />
        Buatkan itinerary rekomendasi
      </label>
      <button type="submit">Simpan trip</button>
      {onCancel && <button type="button" onClick={onCancel}>Batal</button>}
    </form>
  );
}
