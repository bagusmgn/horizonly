// Waktu dalam format "HH:MM" diubah ke menit sejak tengah malam.
export const toMin = (t) => {
  if (!t) return null;
  const [h, m] = t.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  return h * 60 + m;
};

export const fromMin = (n) => {
  const m = ((n % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};

export const durationMin = (a) => {
  const s = toMin(a.start_time);
  const e = toMin(a.end_time);
  if (s == null || e == null || e <= s) return 0;
  return e - s;
};

export function formatDuration(min) {
  if (!min) return '0 mnt';
  const h = Math.floor(min / 60);
  const m = min % 60;
  return [h ? `${h} jam` : '', m ? `${m} mnt` : ''].filter(Boolean).join(' ');
}

// Mengembalikan Set id aktivitas yang jamnya saling tumpang tindih
export function findConflicts(acts) {
  const ids = new Set();
  const timed = acts
    .filter((a) => toMin(a.start_time) != null && toMin(a.end_time) != null)
    .sort((a, b) => toMin(a.start_time) - toMin(b.start_time));

  for (let i = 0; i < timed.length; i++) {
    for (let j = i + 1; j < timed.length; j++) {
      if (toMin(timed[j].start_time) < toMin(timed[i].end_time)) {
        ids.add(timed[i].id);
        ids.add(timed[j].id);
      }
    }
  }
  return ids;
}

export function paceLabel(totalMin) {
  if (totalMin <= 240) return { label: 'Ringan', tone: 'ok' };
  if (totalMin <= 480) return { label: 'Seimbang', tone: 'ok' };
  return { label: 'Padat', tone: 'warn' };
}
