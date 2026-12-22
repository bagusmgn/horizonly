// Kurs relatif terhadap 1 USD. Nilai cadangan hanya perkiraan.
export const FALLBACK_RATES = { USD: 1, IDR: 16300, EUR: 0.92, JPY: 150, SGD: 1.35 };
const API_URL = 'https://open.er-api.com/v6/latest/USD';
const CACHE_KEY = 'tripplanner:rates';
const CACHE_MS = 12 * 60 * 60 * 1000;

export async function fetchRates() {
  try {
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
    if (cached && Date.now() - cached.at < CACHE_MS) return cached.rates;

    const res = await fetch(API_URL);
    if (!res.ok) throw new Error('rate fetch failed');
    const json = await res.json();
    const rates = { ...FALLBACK_RATES, ...json.rates };
    localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), rates }));
    return rates;
  } catch {
    return FALLBACK_RATES;
  }
}

export function convert(amount, from, to, rates) {
  if (from === to) return Number(amount);
  const fromRate = rates[from];
  const toRate = rates[to];
  if (!fromRate || !toRate) return null;
  return (Number(amount) / fromRate) * toRate;
}
