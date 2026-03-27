/**
 * Client-side fallback when API/local saved items omit coordinates.
 * Mirrors server `placesSeed` jitter so pins stay stable per id.
 */
const CITY_LNG_LAT = {
  Marrakech: [-7.9811, 31.6295],
  Fes: [-5.0078, 34.0209],
  Chefchaouen: [-5.2693, 35.1688],
  Casablanca: [-7.5898, 33.5731],
  Essaouira: [-9.7694, 31.5061],
  "High Atlas": [-7.5, 31.2],
  Sahara: [-5.0, 28.5],
  "Atlantic coast": [-9.5, 32.0],
  Morocco: [-7.62, 33.59],
  "North Morocco": [-4.5, 35.0],
};

function coordsFromCityAndId(city, id) {
  const base = CITY_LNG_LAT[city] || CITY_LNG_LAT.Morocco;
  let h = 0;
  const sid = String(id || "");
  for (let i = 0; i < sid.length; i++) h = (h * 31 + sid.charCodeAt(i)) >>> 0;
  const jitterLng = ((h % 200) - 100) / 1200;
  const jitterLat = (((h >> 9) % 200) - 100) / 1200;
  return { lng: base[0] + jitterLng, lat: base[1] + jitterLat };
}

/**
 * @param {Record<string, unknown>} place
 * @returns {{ lng: number, lat: number } | null}
 */
export function getPlaceLngLat(place) {
  if (!place) return null;
  const lat = Number(place.lat);
  const lng = Number(place.lng);
  if (Number.isFinite(lat) && Number.isFinite(lng)) {
    return { lng, lat };
  }
  const city = String(place.city || "Morocco");
  const id = String(place.id || "");
  return coordsFromCityAndId(city, id);
}
