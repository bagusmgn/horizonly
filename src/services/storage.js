const PREFIX = 'tripplanner:';

export function readTable(name) {
  try {
    const raw = localStorage.getItem(PREFIX + name);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function writeTable(name, rows) {
  localStorage.setItem(PREFIX + name, JSON.stringify(rows));
}
