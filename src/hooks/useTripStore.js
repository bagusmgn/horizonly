import { useLocalTable } from './useLocalTable';
import { readTable } from '../services/storage';
import { toMin, fromMin } from '../utils/timeUtils';

export function useTripStore(tripId) {
  const trips = useLocalTable('trips');
  const days = useLocalTable('trip_days');
  const activities = useLocalTable('activities');
  const expenses = useLocalTable('expenses');
  const checklist = useLocalTable('checklist_items');
  const wishlist = useLocalTable('wishlist_items');
  const bookings = useLocalTable('bookings');

  const trip = trips.rows.find((t) => t.id === tripId);

  const tripDays = days.rows
    .filter((d) => d.trip_id === tripId)
    .sort((a, b) => a.day_no - b.day_no);

  const dayIds = tripDays.map((d) => d.id);
  const tripActivities = activities.rows.filter((a) => dayIds.includes(a.day_id));

  const activitiesOfDay = (dayId) =>
    tripActivities
      .filter((a) => a.day_id === dayId)
      .sort((a, b) => a.sort_order - b.sort_order);

  const addActivity = (dayId, data) =>
    activities.create({ day_id: dayId, sort_order: activitiesOfDay(dayId).length, ...data });

  // Mengubah aktivitas. Jika jam mulai berubah, aktivitas sesudahnya di hari yang sama
  // ikut digeser dengan selisih yang sama dan durasinya tetap.
  // Mengembalikan { undo, shifted } agar UI bisa menawarkan pembatalan.
  const updateActivity = (id, patch) => {
    const before = readTable('activities');
    const cur = before.find((a) => a.id === id);
    if (!cur) return { undo: () => {}, shifted: 0 };

    let next = before.map((a) => (a.id === id ? { ...a, ...patch } : a));
    let shifted = 0;
    const oldStart = toMin(cur.start_time);
    const newStart = toMin(patch.start_time);

    if (patch.start_time !== undefined && oldStart != null && newStart != null && newStart !== oldStart) {
      const delta = newStart - oldStart;
      next = next.map((a) => {
        if (a.day_id !== cur.day_id || a.sort_order <= cur.sort_order) return a;
        const s = toMin(a.start_time);
        const e = toMin(a.end_time);
        if (s == null) return a;
        shifted++;
        return {
          ...a,
          start_time: fromMin(s + delta),
          end_time: e != null ? fromMin(e + delta) : a.end_time,
        };
      });
    }

    activities.setAll(next);
    return { undo: () => activities.setAll(before), shifted };
  };

  const moveActivity = (activityId, toDayId, index) => {
    const others = activitiesOfDay(toDayId).filter((a) => a.id !== activityId);
    const safeIndex = index < 0 || index > others.length ? others.length : index;
    const ordered = [...others];
    ordered.splice(safeIndex, 0, { id: activityId });
    ordered.forEach((item, i) => activities.update(item.id, { day_id: toDayId, sort_order: i }));
  };

  const removeActivity = (id) => {
    const row = activities.rows.find((a) => a.id === id);
    activities.remove(id);
    return () => {
      if (row) activities.restore([row]);
    };
  };

  const deleteTrip = () => {
    const snapshot = {
      trips: trips.rows.filter((t) => t.id === tripId),
      days: tripDays,
      activities: tripActivities,
      expenses: expenses.rows.filter((e) => e.trip_id === tripId),
      checklist: checklist.rows.filter((c) => c.trip_id === tripId),
      wishlist: wishlist.rows.filter((w) => w.trip_id === tripId),
      bookings: bookings.rows.filter((b) => b.trip_id === tripId),
    };

    snapshot.activities.forEach((r) => activities.remove(r.id));
    snapshot.days.forEach((r) => days.remove(r.id));
    snapshot.expenses.forEach((r) => expenses.remove(r.id));
    snapshot.checklist.forEach((r) => checklist.remove(r.id));
    snapshot.wishlist.forEach((r) => wishlist.remove(r.id));
    snapshot.bookings.forEach((r) => bookings.remove(r.id));
    snapshot.trips.forEach((r) => trips.remove(r.id));

    return () => {
      trips.restore(snapshot.trips);
      days.restore(snapshot.days);
      activities.restore(snapshot.activities);
      expenses.restore(snapshot.expenses);
      checklist.restore(snapshot.checklist);
      wishlist.restore(snapshot.wishlist);
      bookings.restore(snapshot.bookings);
    };
  };

  return {
    trip,
    tripDays,
    activitiesOfDay,
    expenses: expenses.rows.filter((e) => e.trip_id === tripId),
    checklist: checklist.rows.filter((c) => c.trip_id === tripId),
    wishlist: wishlist.rows.filter((w) => w.trip_id === tripId),
    expensesTable: expenses,
    checklistTable: checklist,
    wishlistTable: wishlist,
    addActivity,
    updateActivity,
    removeActivity,
    moveActivity,
    deleteTrip,
    updateDay: days.update,
    updateTrip: trips.update,
  };
}
