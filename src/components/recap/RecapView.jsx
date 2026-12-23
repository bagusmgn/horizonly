import { formatDayLabel } from '../../utils/dateHelpers';

export default function RecapView({ trip, days, updateTrip, updateDay }) {
  return (
    <div className="panel recap">
      <div>
        <h4>Ringkasan perjalanan</h4>
        <p className="muted">Tulis cerita perjalananmu. Tersimpan otomatis saat kolom tidak lagi dipilih.</p>
      </div>
      <textarea
        defaultValue={trip.recap || ''}
        placeholder="Perjalanan ini tadi..."
        onBlur={(e) => updateTrip(trip.id, { recap: e.target.value })}
      />

      <h4>Catatan per hari</h4>
      {days.map((d) => (
        <div key={d.id} className="recap__day">
          <strong>Hari {d.day_no} · {formatDayLabel(d.date)}</strong>
          <textarea
            defaultValue={d.note || ''}
            placeholder="Apa yang paling berkesan hari ini?"
            onBlur={(e) => updateDay(d.id, { note: e.target.value })}
          />
        </div>
      ))}
    </div>
  );
}
