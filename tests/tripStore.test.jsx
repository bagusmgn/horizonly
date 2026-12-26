// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useTripStore } from '../src/hooks/useTripStore';

const read = (name) => JSON.parse(localStorage.getItem(`tripplanner:${name}`) || '[]');

function seed() {
  localStorage.setItem('tripplanner:trips', JSON.stringify([
    { id: 't1', destination: 'Bali', start_date: '2027-02-01', end_date: '2027-02-03', currency: 'IDR', budget_total: null },
  ]));
  localStorage.setItem('tripplanner:trip_days', JSON.stringify([
    { id: 'd1', trip_id: 't1', day_no: 1, date: '2027-02-01' },
  ]));
  localStorage.setItem('tripplanner:activities', JSON.stringify([
    { id: 'a1', day_id: 'd1', sort_order: 0, start_time: '09:00', end_time: '10:00', title: 'A' },
    { id: 'a2', day_id: 'd1', sort_order: 1, start_time: '10:00', end_time: '11:30', title: 'B' },
  ]));
}

beforeEach(() => localStorage.clear());

describe('useTripStore', () => {
  it('menggeser aktivitas berikutnya saat jam mulai berubah, durasi tetap', () => {
    seed();
    const { result } = renderHook(() => useTripStore('t1'));
    let res;
    act(() => { res = result.current.updateActivity('a1', { start_time: '08:00' }); });

    expect(res.shifted).toBe(1);
    const b = read('activities').find((a) => a.id === 'a2');
    expect(b.start_time).toBe('09:00');
    expect(b.end_time).toBe('10:30');
  });

  it('undo mengembalikan jadwal semula', () => {
    seed();
    const { result } = renderHook(() => useTripStore('t1'));
    let res;
    act(() => { res = result.current.updateActivity('a1', { start_time: '08:00' }); });
    act(() => res.undo());

    const b = read('activities').find((a) => a.id === 'a2');
    expect(b.start_time).toBe('10:00');
    expect(read('activities').find((a) => a.id === 'a1').start_time).toBe('09:00');
  });

  it('undo hapus trip mengembalikan trip dan hari-harinya', () => {
    seed();
    const { result } = renderHook(() => useTripStore('t1'));
    let undo;
    act(() => { undo = result.current.deleteTrip(); });
    expect(read('trips')).toHaveLength(0);
    expect(read('activities')).toHaveLength(0);

    act(() => undo());
    expect(read('trips')).toHaveLength(1);
    expect(read('trip_days')).toHaveLength(1);
    expect(read('activities')).toHaveLength(2);
  });
});
