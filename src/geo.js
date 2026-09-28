// Map and location helpers shared by the pages. Nothing here talks to the SafeLink backend.

export const DEFAULT_CENTER = [-22.9750, 30.4850];
// Approximate bounding box of Limpopo Province [south-west, north-east].
// The backend checks the same numbers (validation/LimpopoBounds.java) - keep them in sync.
export const LIMPOPO_BOUNDS = [[-25.9, 26.3], [-22.0, 32.1]];
// Limpopo outline colour. Same value as --green in index.css
// (Leaflet draws on a canvas/SVG, so it cannot read CSS variables directly).
export const LIMPOPO_GREEN = '#0a7d4f';

export const isInLimpopo = (latitude, longitude) =>
  latitude >= LIMPOPO_BOUNDS[0][0] && latitude <= LIMPOPO_BOUNDS[1][0] &&
  longitude >= LIMPOPO_BOUNDS[0][1] && longitude <= LIMPOPO_BOUNDS[1][1];

// Asks the browser for the user's location once.
// Gives back a promise: {latitude, longitude}, or an error if the user says no.
export function askForLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) { reject(new Error('unavailable')); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ latitude: pos.coords.latitude, longitude: pos.coords.longitude }),
      reject,
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
    );
  });
}

// "Find this place": asks OpenStreetMap Nominatim (a free search service) for a place, but ONLY
// inside Limpopo. It runs only when the user clicks the button.
// Nominatim's rule is at most ONE request per second, so we wait if the last one was too recent.
let lastSearchAt = 0;

export async function findPlace(query) {
  const wait = lastSearchAt + 1000 - Date.now();
  if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
  lastSearchAt = Date.now();

  const params = new URLSearchParams({
    q: query,
    format: 'jsonv2',
    limit: '1',
    countrycodes: 'za',
    // left,top,right,bottom of Limpopo; bounded=1 = ONLY results inside this box
    viewbox: `${LIMPOPO_BOUNDS[0][1]},${LIMPOPO_BOUNDS[1][0]},${LIMPOPO_BOUNDS[1][1]},${LIMPOPO_BOUNDS[0][0]}`,
    bounded: '1',
  });
  // Plain fetch, NOT our api.js: we must not send our login token to another website
  const res = await fetch(`https://nominatim.openstreetmap.org/search?${params}`);
  if (!res.ok) throw new Error('search failed');
  const results = await res.json();
  if (results.length === 0) return null;
  return { latitude: parseFloat(results[0].lat), longitude: parseFloat(results[0].lon) };
}
