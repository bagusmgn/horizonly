import { daysUntil } from './dateHelpers';

export function getTripStatus(trip) {
  const toStart = daysUntil(trip.start_date);
  const toEnd = daysUntil(trip.end_date);
  if (toEnd < 0) return 'done';
  if (toStart <= 0 && toEnd >= 0) return 'ongoing';
  return 'planning';
}
