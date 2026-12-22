import { useEffect, useState } from 'react';
import { fetchRates } from '../services/currency';

export function useRates() {
  const [rates, setRates] = useState(null);

  useEffect(() => {
    let alive = true;
    fetchRates().then((r) => alive && setRates(r));
    return () => { alive = false; };
  }, []);

  return rates;
}
