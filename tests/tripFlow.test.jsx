// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import TripForm from '../src/components/trips/TripForm';

beforeEach(() => localStorage.clear());

describe('alur membuat trip', () => {
  it('menyimpan trip, hari, dan itinerary rekomendasi', () => {
    const onSaved = vi.fn();
    const { container } = render(<TripForm onSaved={onSaved} />);

    fireEvent.change(container.querySelector('[name=destination]'), { target: { value: 'Kyoto, Jepang' } });
    fireEvent.change(container.querySelector('[name=start_date]'), { target: { value: '2027-03-12' } });
    fireEvent.change(container.querySelector('[name=end_date]'), { target: { value: '2027-03-14' } });
    fireEvent.submit(container.querySelector('form'));

    const trips = JSON.parse(localStorage.getItem('tripplanner:trips'));
    const days = JSON.parse(localStorage.getItem('tripplanner:trip_days'));
    const acts = JSON.parse(localStorage.getItem('tripplanner:activities'));

    expect(trips).toHaveLength(1);
    expect(days).toHaveLength(3);
    expect(acts.length).toBeGreaterThan(0);
    expect(acts.every((a) => a.suggested === true)).toBe(true);
    expect(onSaved).toHaveBeenCalledWith(trips[0].id);
  });

  it('tidak membuat itinerary jika opsi rekomendasi dimatikan', () => {
    const { container } = render(<TripForm onSaved={() => {}} />);
    fireEvent.change(container.querySelector('[name=destination]'), { target: { value: 'Bandung' } });
    fireEvent.change(container.querySelector('[name=start_date]'), { target: { value: '2027-04-01' } });
    fireEvent.change(container.querySelector('[name=end_date]'), { target: { value: '2027-04-02' } });
    fireEvent.click(container.querySelector('[name=suggest]'));
    fireEvent.submit(container.querySelector('form'));

    expect(JSON.parse(localStorage.getItem('tripplanner:activities') || '[]')).toHaveLength(0);
  });
});
