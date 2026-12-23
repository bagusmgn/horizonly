import { useCallback, useReducer } from 'react';
import { readTable, writeTable } from '../services/storage';

export function useLocalTable(name) {
  const [, bump] = useReducer((x) => x + 1, 0);
  const rows = readTable(name);

  const save = useCallback(
    (next) => {
      try {
        writeTable(name, next);
      } catch (err) {
        console.error(`Gagal menyimpan tabel "${name}":`, err);
      }
      bump();
    },
    [name]
  );

  const create = useCallback(
    (data) => {
      const row = { id: crypto.randomUUID(), created_at: new Date().toISOString(), ...data };
      save([...readTable(name), row]);
      return row;
    },
    [name, save]
  );

  const update = useCallback(
    (id, patch) => save(readTable(name).map((r) => (r.id === id ? { ...r, ...patch } : r))),
    [name, save]
  );

  const remove = useCallback(
    (id) => save(readTable(name).filter((r) => r.id !== id)),
    [name, save]
  );

  // Mengembalikan baris yang sudah dihapus (dipakai untuk fitur undo)
  const restore = useCallback(
    (rowsToAdd) => save([...readTable(name), ...rowsToAdd]),
    [name, save]
  );

  return { rows, create, update, remove, restore };
}
