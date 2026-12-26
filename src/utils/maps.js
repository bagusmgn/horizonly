// Tautan Google Maps. Jika koordinat tersedia, pakai koordinat agar lebih akurat.
export function mapsUrl(place, lat, lng) {
  if (lat != null && lng != null) {
    return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place || '')}`;
}
