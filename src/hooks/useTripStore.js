import { useLocalTable } from './useLocalTable';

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

  // index merujuk ke posisi di daftar tujuan (tanpa item yang dipindah).
  // Jika index tidak valid, item ditaruh di akhir.
  const moveActivity = (activityId, toDayId, index) => {
    const others = activitiesOfDay(toDayId).filter((a) => a.id !== activityId);
    const safeIndex = index < 0 || index > others.length ? others.length : index;
    const ordered = [...others];
    ordered.splice(safeIndex, 0, { id: activityId });
    ordered.forEach((item, i) => {
      activities.update(item.id, { day_id: toDayId, sort_order: i });
    });
  };

  const deleteTrip = () => {
    tripActivities.forEach((a) => activities.remove(a.id));
    tripDays.forEach((d) => days.remove(d.id));
    expenses.rows.filter((e) => e.trip_id === tripId).forEach((e) => expenses.remove(e.id));
    checklist.rows.filter((c) => c.trip_id === tripId).forEach((c) => checklist.remove(c.id));
    wishlist.rows.filter((w) => w.trip_id === tripId).forEach((w) => wishlist.remove(w.id));
    bookings.rows.filter((b) => b.trip_id === tripId).forEach((b) => bookings.remove(b.id));
    trips.remove(tripId);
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
    updateActivity: activities.update,
    removeActivity: activities.remove,
    moveActivity,
    deleteTrip,
  };
}
