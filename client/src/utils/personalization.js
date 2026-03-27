const KEYS = {
  SAVED: "mx-saved-places",
  RECENT_IDS: "mx-recent-place-ids",
  SEARCHES: "mx-recent-searches",
};

const DEFAULTS = {
  savedPlaces: [],
  recentIds: [],
  recentSearches: [],
};

function safeParse(json, fallback) {
  try {
    return json ? JSON.parse(json) : fallback;
  } catch {
    return fallback;
  }
}

export function getSavedPlaces() {
  return safeParse(localStorage.getItem(KEYS.SAVED), DEFAULTS.savedPlaces);
}

function setSavedPlaces(list) {
  localStorage.setItem(KEYS.SAVED, JSON.stringify(list));
}

/** @returns {boolean} true if now saved */
export function toggleSavedPlace(place) {
  const list = getSavedPlaces();
  const i = list.findIndex((p) => p.id === place.id);
  if (i >= 0) {
    list.splice(i, 1);
    setSavedPlaces(list);
    return false;
  }
  list.unshift({
    id: place.id,
    title: place.title,
    subtitle: place.subtitle,
    locationLabel: place.locationLabel,
    rating: place.rating,
    reviews: place.reviews,
    accent: place.accent,
    tags: place.tags,
  });
  setSavedPlaces(list);
  return true;
}

export function isPlaceSaved(id) {
  return getSavedPlaces().some((p) => p.id === id);
}

export function getRecentPlaceIds() {
  return safeParse(localStorage.getItem(KEYS.RECENT_IDS), DEFAULTS.recentIds);
}

export function recordPlaceView(id) {
  if (!id) return;
  const ids = getRecentPlaceIds().filter((x) => x !== id);
  ids.unshift(id);
  localStorage.setItem(KEYS.RECENT_IDS, JSON.stringify(ids.slice(0, 12)));
}

export function getRecentSearches() {
  return safeParse(localStorage.getItem(KEYS.SEARCHES), DEFAULTS.recentSearches);
}

export function addRecentSearch(q) {
  const t = String(q || "").trim();
  if (!t) return;
  const next = [t, ...getRecentSearches().filter((x) => x !== t)].slice(0, 8);
  localStorage.setItem(KEYS.SEARCHES, JSON.stringify(next));
}
