import { todayLocal } from '../utils/dateHelpers';

const PREFIX = 'tripplanner:';
// Kurs adalah cache, tidak perlu dicadangkan. Tema ikut dicadangkan.
const SKIP = ['tripplanner:rates'];
const APP_ID = 'trip-planner';

function dataKeys() {
  return Object.keys(localStorage).filter((k) => k.startsWith(PREFIX) && !SKIP.includes(k));
}

export function createBackup() {
  const data = {};
  dataKeys().forEach((k) => {
    data[k] = localStorage.getItem(k);
  });

  const payload = { app: APP_ID, version: 1, exportedAt: new Date().toISOString(), data };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = `trip-planner-backup-${todayLocal()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

// Memvalidasi seluruh file dulu, baru mengganti data. Jika file tidak valid,
// data yang ada tidak tersentuh.
export async function restoreBackup(file) {
  let payload;
  try {
    payload = JSON.parse(await file.text());
  } catch {
    throw new Error('File bukan JSON yang valid.');
  }

  if (payload?.app !== APP_ID || typeof payload.data !== 'object' || payload.data === null) {
    throw new Error('File ini bukan cadangan Trip Planner.');
  }

  const entries = Object.entries(payload.data).filter(
    ([k, v]) => k.startsWith(PREFIX) && !SKIP.includes(k) && typeof v === 'string'
  );

  entries.forEach(([k, v]) => {
    if (!Array.isArray(JSON.parse(v))) throw new Error(`Data "${k}" rusak.`);
  });

  dataKeys().forEach((k) => localStorage.removeItem(k));
  entries.forEach(([k, v]) => localStorage.setItem(k, v));
}
