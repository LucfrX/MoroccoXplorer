/**
 * @typedef {{
 *   id: string,
 *   title: string,
 *   subtitle: string,
 *   locationLabel: string,
 *   rating: number,
 *   reviews: number,
 *   accent: string,
 *   tags?: string[],
 *   section?: string,
 *   browseCategory?: string,
 *   city?: string,
 *   price?: number,
 *   duration?: string,
 *   popularityScore?: number,
 * }} ExplorePlace
 */

/**
 * Normalize a saved snapshot from localStorage into ExplorePlace shape.
 * @param {Record<string, unknown>} p
 * @returns {ExplorePlace}
 */
export function savedRecordToExplore(p) {
  const id = String(p.id || "");
  const rating = Number(p.rating) || 0;
  const reviews = Number(p.reviews) || 0;
  return {
    id,
    title: p.title || "Saved place",
    subtitle: p.subtitle || "",
    locationLabel: p.locationLabel || "",
    rating,
    reviews,
    accent: p.accent || "maroon",
    tags: p.tags,
    section: "saved",
    browseCategory: p.browseCategory || "things to do",
    city: p.city || "Morocco",
    price: Number(p.price) || 0,
    duration: p.duration || "Half day",
    popularityScore: reviews * rating,
  };
}
