import { describe, it, expect } from 'vitest';
import { searchTripContent } from '../src/utils/search';

const data = {
  trips: [{ id: 't1', destination: 'Bali', recap: 'Pantai indah sekali' }],
  days: [{ id: 'd1', trip_id: 't1', day_no: 1, date: '2027-02-01', note: '' }],
  activities: [{ id: 'a1', day_id: 'd1', title: 'Sawah terasering', location: 'Ubud', notes: '' }],
  expenses: [{ id: 'e1', trip_id: 't1', description: 'Makan siang', amount: 50000, currency: 'IDR' }],
  checklist: [{ id: 'c1', trip_id: 't1', title: 'Paspor', category: 'document' }],
  wishlist: [],
};

describe('searchTripContent', () => {
  it('menemukan aktivitas dan menyertakan nama trip', () => {
    const r = searchTripContent('sawah', data);
    expect(r[0].type).toBe('Aktivitas');
    expect(r[0].tripName).toBe('Bali');
  });

  it('mengabaikan query yang terlalu pendek', () => {
    expect(searchTripContent('a', data)).toEqual([]);
  });

  it('menemukan pengeluaran dan checklist', () => {
    expect(searchTripContent('makan', data)[0].type).toBe('Pengeluaran');
    expect(searchTripContent('paspor', data)[0].type).toBe('Checklist');
  });

  it('menemukan kenangan di ringkasan trip', () => {
    expect(searchTripContent('pantai', data)[0].type).toBe('Kenangan');
  });
});
