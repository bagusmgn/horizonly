import { useEffect, useState } from 'react';

const KEY = 'tripplanner:a11y';
const DEFAULTS = { fontScale: 'normal', highContrast: false };
const SCALE = { normal: '100%', large: '112.5%', xlarge: '125%' };

export function readA11y() {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
  } catch {
    return DEFAULTS;
  }
}

export function applyA11y(s) {
  const root = document.documentElement;
  root.style.fontSize = SCALE[s.fontScale] || SCALE.normal;
  root.dataset.contrast = s.highContrast ? 'high' : 'normal';
}

export function useA11y() {
  const [settings, setSettings] = useState(readA11y);

  useEffect(() => {
    applyA11y(settings);
    try {
      localStorage.setItem(KEY, JSON.stringify(settings));
    } catch {
      // penyimpanan penuh atau diblokir, pengaturan tetap berlaku untuk sesi ini
    }
  }, [settings]);

  return [settings, setSettings];
}
