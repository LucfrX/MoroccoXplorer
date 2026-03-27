/** In-memory catalog for GET /api/places (replace with DB later). */

function priceFromId(id) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return 45 + (h % 280);
}

const DURATIONS = ["Half day", "Full day", "2 days", "3+ days"];

function durationFromId(id) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 17 + id.charCodeAt(i)) >>> 0;
  return DURATIONS[h % DURATIONS.length];
}

function inferBrowseCategory(p) {
  const t = `${p.title} ${p.subtitle}`.toLowerCase();
  if (/\briad\b/i.test(t)) return "riads";
  if (
    /food|cooking|restaurant|tasting|kitchen|trail|spice|market-to-table|sea-to-plate/i.test(
      t
    )
  )
    return "restaurants";
  if (
    /tour|desert|plan|workshop|guided|culture tour|trip|itinerary|route|walk|excursion|roman|ruins|stay overnight/i.test(
      t
    )
  )
    return "culture tours";
  return "things to do";
}

/** [lng, lat] for Mapbox (WGS84), approximate city centers + per-id jitter in enrich */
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
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  const jitterLng = ((h % 200) - 100) / 1200;
  const jitterLat = (((h >> 9) % 200) - 100) / 1200;
  return { lng: base[0] + jitterLng, lat: base[1] + jitterLat };
}

function inferCity(p) {
  const l = (p.locationLabel || "").toLowerCase();
  const title = (p.title || "").toLowerCase();
  if (l.includes("marrakech") || title.includes("marrakech"))
    return "Marrakech";
  if (l.includes("fes") || l.includes("fez") || title.includes("fes"))
    return "Fes";
  if (l.includes("chefchaouen")) return "Chefchaouen";
  if (l.includes("casablanca")) return "Casablanca";
  if (l.includes("essaouira")) return "Essaouira";
  if (l.includes("atlas")) return "High Atlas";
  if (l.includes("sahara")) return "Sahara";
  if (l.includes("north morocco")) return "North Morocco";
  if (l.includes("atlantic")) return "Atlantic coast";
  if (l === "morocco" || l.includes("morocco route")) return "Morocco";
  const raw = p.locationLabel?.trim();
  if (raw && raw.length < 40 && !raw.includes(",")) return raw;
  return "Morocco";
}

function enrich(p, section) {
  const rating = p.rating ?? 0;
  const reviews = p.reviews ?? 0;
  const city = p.city || inferCity(p);
  const browseCategory = inferBrowseCategory(p);
  const price = priceFromId(p.id);
  const { lng, lat } = coordsFromCityAndId(city, p.id);
  return {
    ...p,
    section,
    browseCategory,
    city,
    lng,
    lat,
    price,
    duration: durationFromId(p.id),
    popularityScore: reviews * rating,
  };
}

const interestRaw = [
  {
    id: "mx-interest-medinas",
    title: "Medinas & Souks",
    subtitle: "Wander like a local",
    locationLabel: "Popular in Morocco",
    rating: 4.7,
    reviews: 1280,
    accent: "maroon",
    tags: ["Popular"],
  },
  {
    id: "mx-interest-desert",
    title: "Desert Adventures",
    subtitle: "Sunsets, dunes, and stories",
    locationLabel: "Sahara region",
    rating: 4.8,
    reviews: 972,
    accent: "amber",
    tags: ["Top rated"],
  },
  {
    id: "mx-interest-food",
    title: "Food & Cooking",
    subtitle: "Taste the flavors of Morocco",
    locationLabel: "Local kitchens",
    rating: 4.7,
    reviews: 640,
    accent: "emerald",
  },
  {
    id: "mx-interest-art",
    title: "Art & Culture",
    subtitle: "Crafts, museums, and heritage",
    locationLabel: "Culture lovers",
    rating: 4.6,
    reviews: 520,
    accent: "violet",
  },
  {
    id: "mx-interest-family",
    title: "Family-Friendly",
    subtitle: "Easy day plans for everyone",
    locationLabel: "Best for families",
    rating: 4.5,
    reviews: 410,
    accent: "blue",
  },
  {
    id: "mx-interest-photo",
    title: "Photography",
    subtitle: "Iconic moments, captured",
    locationLabel: "Picture-perfect",
    rating: 4.7,
    reviews: 355,
    accent: "rose",
    tags: ["Popular"],
  },
];

const pickedRaw = [
  {
    id: "mx-pick-chefchaouen",
    title: "Chefchaouen Blue Walk",
    subtitle: "Calm streets & views",
    locationLabel: "Chefchaouen",
    rating: 4.8,
    reviews: 2100,
    accent: "blue",
    tags: ["Top rated"],
  },
  {
    id: "mx-pick-atlas",
    title: "Atlas Mountain Day Trip",
    subtitle: "Fresh air and highlights",
    locationLabel: "High Atlas",
    rating: 4.7,
    reviews: 1540,
    accent: "emerald",
  },
  {
    id: "mx-pick-marrakech-souks",
    title: "Marrakech Evening Souks",
    subtitle: "Lights, music, and bites",
    locationLabel: "Marrakech",
    rating: 4.6,
    reviews: 1850,
    accent: "maroon",
    tags: ["Popular"],
  },
  {
    id: "mx-pick-volubilis",
    title: "Volubilis Roman Ruins",
    subtitle: "Walk through history",
    locationLabel: "Fes area",
    rating: 4.7,
    reviews: 890,
    accent: "violet",
  },
  {
    id: "mx-pick-essaouira",
    title: "Essaouira Coast Escape",
    subtitle: "Sea breeze & culture",
    locationLabel: "Essaouira",
    rating: 4.6,
    reviews: 770,
    accent: "amber",
  },
  {
    id: "mx-pick-fes-crafts",
    title: "Fes Crafts & Workshops",
    subtitle: "Learn how it's made",
    locationLabel: "Fes",
    rating: 4.7,
    reviews: 630,
    accent: "emerald",
  },
];

function nearRawForCity(c) {
  const city = c || "Morocco";
  return [
    {
      id: "mx-near-medina",
      title: `${city} Medina Highlights`,
      subtitle: "Guided stroll & local tips",
      locationLabel: city,
      city,
      rating: 4.8,
      reviews: 980,
      accent: "maroon",
      tags: ["Popular"],
    },
    {
      id: "mx-near-courtyards",
      title: `${city} Hidden Courtyards`,
      subtitle: "Architecture + atmosphere",
      locationLabel: city,
      city,
      rating: 4.7,
      reviews: 740,
      accent: "violet",
    },
    {
      id: "mx-near-food",
      title: `${city} Food Trail`,
      subtitle: "Sweet, savory, unforgettable",
      locationLabel: city,
      city,
      rating: 4.7,
      reviews: 620,
      accent: "emerald",
    },
    {
      id: "mx-near-artisan",
      title: `${city} Artisan Stops`,
      subtitle: "Crafts you can take home",
      locationLabel: city,
      city,
      rating: 4.6,
      reviews: 510,
      accent: "amber",
    },
    {
      id: "mx-near-sunset",
      title: `${city} Sunset Spots`,
      subtitle: "Golden hour made easy",
      locationLabel: city,
      city,
      rating: 4.8,
      reviews: 460,
      accent: "rose",
      tags: ["Top rated"],
    },
    {
      id: "mx-near-music",
      title: `${city} Local Music Night`,
      subtitle: "Feel the culture in motion",
      locationLabel: city,
      city,
      rating: 4.6,
      reviews: 390,
      accent: "blue",
    },
  ];
}

const inspirationRaw = [
  {
    id: "mx-inspo-3day",
    title: "A 3-day culture plan",
    subtitle: "Compact and unforgettable",
    locationLabel: "Morocco route",
    rating: 4.7,
    reviews: 520,
    accent: "maroon",
  },
  {
    id: "mx-inspo-riad",
    title: "The perfect riad stay",
    subtitle: "Rest, reset, repeat",
    locationLabel: "Riad life",
    rating: 4.8,
    reviews: 680,
    accent: "emerald",
    tags: ["Popular"],
  },
  {
    id: "mx-inspo-markets",
    title: "Colorful markets route",
    subtitle: "From spice to silk",
    locationLabel: "Souk essentials",
    rating: 4.6,
    reviews: 410,
    accent: "amber",
  },
];

const coastRaw = [
  {
    id: "mx-coast-towns",
    title: "Coastal towns & streets",
    subtitle: "Slow travel, big charm",
    locationLabel: "Atlantic coast",
    rating: 4.6,
    reviews: 560,
    accent: "blue",
  },
  {
    id: "mx-coast-tastings",
    title: "Market-to-table tastings",
    subtitle: "Fresh catches and classics",
    locationLabel: "Sea-to-plate",
    rating: 4.7,
    reviews: 430,
    accent: "emerald",
  },
  {
    id: "mx-coast-sunrise",
    title: "Sunrise viewpoints",
    subtitle: "Quiet mornings, beautiful scenes",
    locationLabel: "Golden hour",
    rating: 4.8,
    reviews: 310,
    accent: "rose",
    tags: ["Top rated"],
  },
];

const landmarkRaw = [
  {
    id: "mx-land-marrakech",
    title: "The Medina of Marrakech",
    subtitle: "A world inside the city",
    locationLabel: "Marrakech",
    rating: 4.8,
    reviews: 2200,
    accent: "maroon",
    tags: ["Popular", "Top rated"],
  },
  {
    id: "mx-land-hassan",
    title: "Hassan II area vibes",
    subtitle: "Morocco’s modern feel",
    locationLabel: "Casablanca",
    rating: 4.6,
    reviews: 980,
    accent: "violet",
  },
  {
    id: "mx-land-cedar",
    title: "Cedar forests escape",
    subtitle: "Green air, fresh trails",
    locationLabel: "North Morocco",
    rating: 4.7,
    reviews: 740,
    accent: "emerald",
  },
];

function buildCatalog() {
  const out = [];
  interestRaw.forEach((p) => out.push(enrich(p, "interest")));
  pickedRaw.forEach((p) => out.push(enrich(p, "picked")));
  nearRawForCity("Morocco").forEach((p) => out.push(enrich(p, "nearby")));
  inspirationRaw.forEach((p) => out.push(enrich(p, "itineraries")));
  coastRaw.forEach((p) => out.push(enrich(p, "coast")));
  landmarkRaw.forEach((p) => out.push(enrich(p, "landmarks")));
  return out;
}

const PLACES = buildCatalog();

module.exports = { PLACES, enrich, inferCity, inferBrowseCategory };
