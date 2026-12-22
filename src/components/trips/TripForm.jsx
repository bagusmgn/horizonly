import { useState } from 'react';
import { useLocalTable } from '../../hooks/useLocalTable';
import { buildTripDays } from '../../utils/dateHelpers';
import MoneyInput from '../common/MoneyInput';

const INITIAL = {
  name: '',
  destination: '',
  country_code: 'ID',
  trip_type: 'domestic',
  start_date: '',
  end_date: '',
  currency: 'IDR',
  budget_total: '',
};

export default function TripForm({ onSaved, onCancel }) {
  const [form, setForm] = useState(INITIAL);
  const trips = useLocalTable('trips');
  const tripDays = useLocalTable('trip_days');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.destination || !form.start_date || !form.end_date) return;
    if (form.end_date < form.start_date) return;

    const trip = trips.create({
      ...form,
      budget_total: form.budget_total ? Number(form.budget_total) : null,
    });
    buildTripDays(form.start_date, form.end_date).forEach((d) =>
      tripDays.create({ trip_id: trip.id, ...d })
    );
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
      <button type="submit">Simpan trip</button>
      {onCancel && <button type="button" onClick={onCancel}>Batal</button>}
    </form>
  );
}
