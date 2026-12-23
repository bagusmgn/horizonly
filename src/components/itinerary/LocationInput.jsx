import { useEffect, useRef, useState } from 'react';

// Pencarian tempat memakai OpenStreetMap Nominatim (tanpa kunci API).
// Dipanggil setelah pengguna berhenti mengetik 450 ms.
export default function LocationInput({ value, onChange, onPick }) {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const skipSearch = useRef(false);

  useEffect(() => {
    if (skipSearch.current) {
      skipSearch.current = false;
      return;
    }
    const q = (value || '').trim();
    if (q.length < 3) {
      setResults([]);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&limit=5&q=${encodeURIComponent(q)}`,
          { headers: { 'Accept-Language': 'id' } }
        );
        const json = await res.json();
        if (!cancelled) {
          setResults(json.map((r) => ({ label: r.display_name, lat: Number(r.lat), lng: Number(r.lon) })));
        }
      } catch {
        if (!cancelled) setResults([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 450);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [value]);

  const pick = (r) => {
    const short = r.label.split(',').slice(0, 2).join(',').trim();
    skipSearch.current = true;
    setResults([]);
    onPick({ location: short, lat: r.lat, lng: r.lng });
  };

  return (
    <div className="loc-wrap">
      <input
        name="location"
        placeholder="Lokasi (ketik untuk mencari)"
        value={value}
        autoComplete="off"
        onChange={(e) => onChange(e.target.value)}
      />
      {(loading || results.length > 0) && (
        <div className="loc-results">
          {loading && <p className="muted loc-note">Mencari...</p>}
          {results.map((r, i) => (
            <button
              type="button"
              key={`${r.lat}-${i}`}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => pick(r)}
            >
              {r.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
