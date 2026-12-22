export default function RangeSlider({ min, max, step, value, onChange, format }) {
  const [lo, hi] = value;
  const span = max - min || 1;
  const pct = (v) => ((v - min) / span) * 100;

  return (
    <div className="range">
      <div className="range__labels">
        <span>{format(lo)}</span>
        <span>{format(hi)}</span>
      </div>
      <div className="range__track">
        <div className="range__fill" style={{ left: `${pct(lo)}%`, right: `${100 - pct(hi)}%` }} />
        <input
          type="range"
          className="range__input"
          min={min}
          max={max}
          step={step}
          value={lo}
          aria-label="Anggaran minimum"
          onChange={(e) => onChange([Math.min(Number(e.target.value), hi), hi])}
        />
        <input
          type="range"
          className="range__input"
          min={min}
          max={max}
          step={step}
          value={hi}
          aria-label="Anggaran maksimum"
          onChange={(e) => onChange([lo, Math.max(Number(e.target.value), lo)])}
        />
      </div>
    </div>
  );
}
