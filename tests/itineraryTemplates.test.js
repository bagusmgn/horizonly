import { describe, it, expect } from 'vitest';
import { generateItinerary } from '../src/utils/itineraryTemplates';

describe('generateItinerary', () => {
  it('menghasilkan jumlah hari sesuai', () => {
    expect(generateItinerary('Kyoto, Jepang', 5)).toHaveLength(5);
  });

  it('pace santai membatasi jumlah aktivitas hari tengah', () => {
    const plan = generateItinerary('Bali', 4, { pace: 'santai' });
    expect(plan[1].length).toBeLessThanOrEqual(2);
  });

  it('pace padat tidak memotong aktivitas', () => {
    const plan = generateItinerary('Bali', 4, { pace: 'padat' });
    expect(plan[1].length).toBe(4);
  });

  it('destinasi tanpa template memakai template umum', () => {
    const plan = generateItinerary('Narnia', 3);
    expect(plan[0][0].title).toContain('Narnia');
  });

  it('hari terakhir berisi kegiatan kepulangan', () => {
    const plan = generateItinerary('Bali', 3);
    expect(plan[2].some((a) => /check-out/i.test(a.title))).toBe(true);
  });

  it('anggaran hemat menambahkan tips makan', () => {
    const plan = generateItinerary('Jepang', 3, { budget: 300000, currency: 'IDR' });
    const food = plan[1].find((a) => /makan/i.test(a.title));
    expect(food.notes).toMatch(/hemat/i);
  });

  it('destinasi baru Lombok dan Malaysia punya template khusus', () => {
    expect(generateItinerary('Lombok', 3)[1][0].title).toContain('Pantai Kuta');
    expect(generateItinerary('Kuala Lumpur', 3)[1][0].title).toContain('Petronas');
  });
});
