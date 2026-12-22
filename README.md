# Trip Planner

Aplikasi perencana perjalanan (domestik dan luar negeri) dengan itinerary, anggaran multi-mata uang, checklist, dan wishlist. Data disimpan di localStorage browser.

## Menjalankan

```bash
npm install
npm run dev
```

Buka alamat yang ditampilkan di terminal, biasanya http://localhost:5173.

## Build produksi

```bash
npm run build
npm run preview
```

## Catatan

- Kurs diambil dari open.er-api.com dan di-cache 12 jam. Jika gagal, dipakai kurs cadangan di `src/services/currency.js`.
- Data tersimpan per browser. Menghapus data situs akan menghapus trip.
