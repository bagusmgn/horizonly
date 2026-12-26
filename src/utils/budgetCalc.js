import { convert } from '../services/currency';

export const CATEGORIES = [
  { key: 'transport', label: 'Transportasi' },
  { key: 'accommodation', label: 'Akomodasi' },
  { key: 'food', label: 'Makan' },
  { key: 'ticket', label: 'Tiket & wisata' },
  { key: 'shopping', label: 'Belanja' },
  { key: 'other', label: 'Lain-lain' },
];

// Jumlah pengeluaran dalam mata uang trip. Memakai kurs saat transaksi dicatat
// jika tersedia, supaya total tidak berubah ketika kurs bergerak.
export function tripAmount(e, trip, rates) {
  if (e.amount_trip != null && !Number.isNaN(Number(e.amount_trip))) return Number(e.amount_trip);
  return convert(e.amount, e.currency, trip.currency, rates) ?? 0;
}

export function summarizeExpenses(expenses, trip, rates) {
  const toTrip = (e) => tripAmount(e, trip, rates);
  const budget = Number(trip.budget_total) || 0;
  const total = expenses.reduce((acc, e) => acc + toTrip(e), 0);

  return {
    total,
    budget,
    remaining: budget - total,
    percent: budget ? Math.round((total / budget) * 100) : 0,
    overBudget: budget > 0 && total > budget,
    byCategory: CATEGORIES.map((c) => ({
      ...c,
      amount: expenses.filter((e) => e.category === c.key).reduce((acc, e) => acc + toTrip(e), 0),
    })),
    unconverted: expenses.filter(
      (e) => e.amount_trip == null && convert(e.amount, e.currency, trip.currency, rates) === null
    ).length,
  };
}
