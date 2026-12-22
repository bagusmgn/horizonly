// Semua tanggal diperlakukan sebagai tanggal lokal (YYYY-MM-DD),
// bukan UTC, agar tidak bergeser satu hari.
export function parseLocalDate(str) {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function toDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function todayLocal() {
  return toDateKey(new Date());
}

export function buildTripDays(startDate, endDate) {
  const days = [];
  const end = parseLocalDate(endDate);
  let dayNo = 1;
  for (let d = parseLocalDate(startDate); d <= end; d.setDate(d.getDate() + 1)) {
    days.push({ day_no: dayNo++, date: toDateKey(d) });
  }
  return days;
}

export function daysUntil(dateStr) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((parseLocalDate(dateStr) - today) / 86400000);
}

export function formatRange(startDate, endDate) {
  const opts = { day: 'numeric', month: 'short', year: 'numeric' };
  const s = parseLocalDate(startDate).toLocaleDateString('id-ID', opts);
  const e = parseLocalDate(endDate).toLocaleDateString('id-ID', opts);
  return `${s} – ${e}`;
}

export function formatDayLabel(dateStr) {
  return parseLocalDate(dateStr).toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  });
}
