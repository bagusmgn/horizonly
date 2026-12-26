import { describe, it, expect } from 'vitest';
import { toMin, fromMin, durationMin, findConflicts, formatDuration, paceLabel } from '../src/utils/timeUtils';

describe('timeUtils', () => {
  it('mengubah jam ke menit dan sebaliknya', () => {
    expect(toMin('09:20')).toBe(560);
    expect(fromMin(560)).toBe('09:20');
  });

  it('menghitung durasi', () => {
    expect(durationMin({ start_time: '09:00', end_time: '11:30' })).toBe(150);
    expect(durationMin({ start_time: '11:00', end_time: '09:00' })).toBe(0);
  });

  it('mendeteksi jadwal yang bentrok', () => {
    const acts = [
      { id: 'a', start_time: '09:00', end_time: '11:00' },
      { id: 'b', start_time: '10:30', end_time: '12:00' },
      { id: 'c', start_time: '13:00', end_time: '14:00' },
    ];
    expect([...findConflicts(acts)].sort()).toEqual(['a', 'b']);
  });

  it('memformat durasi', () => {
    expect(formatDuration(150)).toBe('2 jam 30 mnt');
    expect(formatDuration(120)).toBe('2 jam');
  });

  it('memberi label kepadatan', () => {
    expect(paceLabel(600).label).toBe('Padat');
    expect(paceLabel(120).label).toBe('Ringan');
  });
});
