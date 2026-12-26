import { describe, it, expect } from 'vitest';
import { summarizeExpenses } from '../src/utils/budgetCalc';

const rates = { USD: 1, IDR: 16000, JPY: 150 };

describe('summarizeExpenses', () => {
  it('menjumlahkan semua pengeluaran dalam mata uang trip', () => {
    const trip = { currency: 'USD', budget_total: 100 };
    const expenses = [
      { amount: 50, currency: 'USD', category: 'food' },
      { amount: 160000, currency: 'IDR', category: 'transport' },
    ];
    const s = summarizeExpenses(expenses, trip, rates);
    expect(s.total).toBeCloseTo(60);
    expect(s.remaining).toBeCloseTo(40);
    expect(s.overBudget).toBe(false);
  });

  it('mendeteksi pengeluaran melebihi anggaran', () => {
    const trip = { currency: 'USD', budget_total: 50 };
    const s = summarizeExpenses([{ amount: 60, currency: 'USD', category: 'food' }], trip, rates);
    expect(s.overBudget).toBe(true);
  });
});

describe('kurs saat transaksi', () => {
  it('memakai amount_trip yang tersimpan, bukan kurs terbaru', () => {
    const trip = { currency: 'IDR', budget_total: 1000000 };
    const expenses = [{ amount: 10, currency: 'USD', amount_trip: 150000, category: 'food' }];
    const s = summarizeExpenses(expenses, trip, { USD: 1, IDR: 20000 });
    expect(s.total).toBe(150000);
  });
});
