import { readTable } from './storage';
import { toDateKey } from '../utils/dateHelpers';
import { toMin } from '../utils/timeUtils';

const KEY = 'tripplanner:notified';
const LEAD_MINUTES = 10;

export const notificationsSupported = () => typeof window !== 'undefined' && 'Notification' in window;

export async function requestNotificationPermission() {
  if (!notificationsSupported()) return 'unsupported';
  return Notification.requestPermission();
}

function readNotified(today) {
  try {
    const all = JSON.parse(localStorage.getItem(KEY) || '{}');
    return Object.fromEntries(Object.entries(all).filter(([k]) => k.startsWith(today)));
  } catch {
    return {};
  }
}

// Mengirim notifikasi untuk aktivitas yang akan dimulai dalam 10 menit.
// Hanya berjalan saat aplikasi terbuka atau di tab latar belakang.
export function checkReminders(now = new Date()) {
  if (!notificationsSupported() || Notification.permission !== 'granted') return 0;

  const today = toDateKey(now);
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const days = readTable('trip_days').filter((d) => d.date === today);
  const dayById = new Map(days.map((d) => [d.id, d]));
  const trips = readTable('trips');
  const acts = readTable('activities').filter((a) => dayById.has(a.day_id) && !a.done);
  const sent = readNotified(today);
  let count = 0;

  acts.forEach((a) => {
    const start = toMin(a.start_time);
    if (start == null) return;
    const diff = start - nowMin;
    const key = `${today}:${a.id}`;
    if (diff < 0 || diff > LEAD_MINUTES || sent[key]) return;

    const day = dayById.get(a.day_id);
    const trip = trips.find((t) => t.id === day.trip_id);
    try {
      new Notification(`Sebentar lagi: ${a.title}`, {
        body: `${a.start_time}${trip ? ' · ' + trip.destination : ''}`,
        icon: '/icons/icon.svg',
        tag: key,
      });
    } catch (err) {
      console.error('Notifikasi gagal:', err);
    }
    sent[key] = true;
    count++;
  });

  localStorage.setItem(KEY, JSON.stringify(sent));
  return count;
}

export function startReminders() {
  checkReminders();
  return setInterval(checkReminders, 60 * 1000);
}
