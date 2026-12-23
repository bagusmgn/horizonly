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

  const moveActivity = (activityId, toDayId, index) => {
    const others = activitiesOfDay(toDayId).filter((a) => a.id !== activityId);
    const safeIndex = index < 0 || index > others.length ? others.length : index;
    const ordered = [...others];
    ordered.splice(safeIndex, 0, { id: activityId });
    ordered.forEach((item, i) => activities.update(item.id, { day_id: toDayId, sort_order: i }));
  };

  // Mengembalikan fungsi undo
  const removeActivity = (id) => {
    const row = activities.rows.find((a) => a.id === id);
    activities.remove(id);
    return () => {
      if (row) activities.restore([row]);
    };
  };

  // Menghapus trip beserta data turunannya. Mengembalikan fungsi undo.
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
    updateActivity: activities.update,
    removeActivity,
    moveActivity,
    deleteTrip,
  };
}
