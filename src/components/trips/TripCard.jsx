import { daysUntil, formatRange } from '../../utils/dateHelpers';
import { summarizeExpenses } from '../../utils/budgetCalc';

export default function TripCard({ trip, expenses = [], rates, onOpen }) {
  const left = daysUntil(trip.start_date);
  const summary = rates ? summarizeExpenses(expenses, trip, rates) : null;
  const budget = Number(trip.budget_total) || 0;
  const percent = summary && budget ? Math.min(100, summary.percent) : 0;

  return (
    <div
      className="trip-card"
      role="button"
      tabIndex={0}
      onClick={() => onOpen(trip.id)}
      onKeyDown={(e) => { if (e.key === 'Enter') onOpen(trip.id); }}
    >
      <div className="trip-card__header">
        <span className="trip-card__flag">
          {trip.trip_type === 'international' ? '🌏' : '🇮🇩'}
        </span>
        <h3>{trip.destination}</h3>
      </div>
      <p className="trip-card__dates">{formatRange(trip.start_date, trip.end_date)}</p>
      <p className="trip-card__countdown">
        {left > 0 ? `${left} hari lagi` : left === 0 ? 'Hari ini berangkat' : 'Sudah berangkat'}
      </p>
      {budget > 0 && (
        <div className="trip-card__budget">
          <div className="budget__bar">
            <div className="trip-card__bar" style={{ width: `${percent}%` }} />
          </div>
          <span>{percent}% dari anggaran</span>
        </div>
      )}
    </div>
  );
}
