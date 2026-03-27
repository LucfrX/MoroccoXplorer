const WIKI_URL =
  "https://en.wikipedia.org/wiki/List_of_municipalities,_communes,_and_arrondissements_of_Morocco";

let cachedCities = null;

const FALLBACK_CITIES = [
  "Marrakech",
  "Casablanca",
  "Fès",
  "Rabat",
  "Tangier",
  "Agadir",
  "Meknès",
  "Oujda",
];

function decodeHtmlEntities(input) {
  if (!input) return "";
  return input
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#39;/g, "'")
    .replace(/&#(\d+);/g, (_m, code) => String.fromCharCode(Number(code)));
}

function extractFirstColumnCitiesFromTable(tableHtml) {
  const rows = tableHtml.match(/<tr[\s\S]*?<\/tr>/g) || [];
  const cities = new Set();

  for (const row of rows) {
    // Take the first <td> cell in the row.
    const firstTdMatch = row.match(/<td[^>]*>\s*([\s\S]*?)<\/td>/i);
    if (!firstTdMatch) continue;
    const firstTd = firstTdMatch[1];

    // Extract the first anchor in that cell.
    const cityMatch = firstTd.match(
      /<a[^>]*href="\/wiki\/[^"]+"[^>]*>([^<]+)<\/a>/i
    );
    if (!cityMatch) continue;

    const city = decodeHtmlEntities(cityMatch[1]).trim();
    if (city) cities.add(city);
  }

  return Array.from(cities);
}

async function loadCitiesFromWikipedia() {
  const res = await fetch(WIKI_URL, {
    headers: {
      // Some servers are picky about default user agents.
      "User-Agent": "MoroccoXplorer/1.0 (dev; fetch wikipedia for city list)",
    },
  });
  if (!res.ok) {
    throw new Error(`Wikipedia request failed: ${res.status}`);
  }

  const html = await res.text();

  // Grab the main table: the one that contains "Geographiccode".
  const tableMatch = html.match(
    /<table[^>]*class="wikitable[\s\S]*?Geographiccode[\s\S]*?<\/table>/i
  );
  if (!tableMatch) {
    throw new Error("Could not locate cities table on Wikipedia HTML");
  }

  const cities = extractFirstColumnCitiesFromTable(tableMatch[0]);
  if (!cities.length) throw new Error("No cities extracted from Wikipedia table");
  return cities;
}

async function getCities() {
  if (cachedCities && cachedCities.length) return cachedCities;
  cachedCities = await loadCitiesFromWikipedia().catch(() => FALLBACK_CITIES);
  return cachedCities;
}

const getRandomCity = async (_req, res) => {
  const cities = await getCities();
  const idx = Math.floor(Math.random() * cities.length);
  const city = cities[idx] || "Morocco";
  res.json({ city });
};

module.exports = { getRandomCity };

