import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Heart, MapPin, Star } from "lucide-react";
import L from "leaflet";
import { MapContainer, Marker, TileLayer } from "react-leaflet";
import ScrollReveal from "../components/ScrollReveal";
import { fetchPlaceById } from "../api/placesApi";
import {
  isPlaceSaved,
  recordPlaceView,
  toggleSavedPlace,
} from "../utils/personalization";
import { getPlaceLngLat } from "../utils/placeCoords";
import { trackEvent } from "../utils/analytics";
import { useI18n } from "../i18n/I18nProvider";

const FALLBACK_IMAGE =
  "https://picsum.photos/seed/moroccoxplorer-place/1400/900";
const DARK_TILE = {
  url: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
  attribution:
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
  subdomains: "abcd",
};

function LoadingSkeleton() {
  return (
    <div className="space-y-4">
      <div className="h-72 animate-pulse rounded-3xl bg-slate-200/80 dark:bg-slate-800" />
      <div className="h-8 w-2/3 animate-pulse rounded bg-slate-200/80 dark:bg-slate-800" />
      <div className="h-24 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-slate-800/90" />
    </div>
  );
}

function ImageGallery({ images, title }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const safeImages = images.length > 0 ? images : [FALLBACK_IMAGE];
  const active = safeImages[activeIndex] || safeImages[0];

  return (
    <section className="overflow-hidden rounded-3xl border border-slate-200/70 bg-white/70 backdrop-blur dark:border-white/10 dark:bg-slate-950/55">
      <img
        src={active}
        alt={title}
        className="h-72 w-full object-cover sm:h-96"
        loading="eager"
      />
      <div className="grid grid-cols-4 gap-2 p-3 sm:grid-cols-6">
        {safeImages.slice(0, 6).map((img, i) => (
          <button
            type="button"
            key={`${img}-${i}`}
            onClick={() => setActiveIndex(i)}
            className={`overflow-hidden rounded-xl border transition ${
              activeIndex === i
                ? "border-[#006233] ring-2 ring-[#006233]/30"
                : "border-slate-200/80 dark:border-white/10"
            }`}
          >
            <img
              src={img}
              alt={`${title} ${i + 1}`}
              className="h-16 w-full object-cover sm:h-20"
              loading="lazy"
            />
          </button>
        ))}
      </div>
    </section>
  );
}

function PlaceHeader({ place }) {
  const tags = Array.isArray(place.tags) ? place.tags : [];
  return (
    <section className="space-y-3 rounded-3xl border border-slate-200/70 bg-white/70 p-5 backdrop-blur dark:border-white/10 dark:bg-slate-950/55">
      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        <span className="inline-flex items-center gap-1">
          <MapPin className="h-3.5 w-3.5" />
          {place.city || place.locationLabel || "Morocco"}
        </span>
        <span>·</span>
        <span>{place.duration || "Flexible"}</span>
      </div>
      <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
        {place.title}
      </h1>
      <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
        <span className="inline-flex items-center gap-1 font-semibold">
          <Star className="h-4 w-4 text-amber-500" />
          {(place.rating || 0).toFixed(1)}
        </span>
        <span>{(place.reviews || 0).toLocaleString()} reviews</span>
      </div>
      {tags.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-slate-200/80 bg-white/80 px-2.5 py-1 text-xs font-medium text-slate-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200"
            >
              {tag}
            </span>
          ))}
        </div>
      ) : null}
    </section>
  );
}

function PlaceInfo({ place, t }) {
  return (
    <section className="space-y-4 rounded-3xl border border-slate-200/70 bg-white/70 p-5 backdrop-blur dark:border-white/10 dark:bg-slate-950/55">
      <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
        {t("place_about", "About this place")}
      </h2>
      <p className="text-sm leading-7 text-slate-700 dark:text-slate-300">
        {place.description || place.subtitle || "No details available yet."}
      </p>
      <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
        <div className="rounded-2xl bg-slate-100/70 p-3 dark:bg-white/[0.06]">
          <p className="text-xs uppercase tracking-wide text-slate-500">{t("place_price", "Price")}</p>
          <p className="mt-1 font-semibold text-slate-900 dark:text-white">
            MAD {place.price ?? "--"}
          </p>
        </div>
        <div className="rounded-2xl bg-slate-100/70 p-3 dark:bg-white/[0.06]">
          <p className="text-xs uppercase tracking-wide text-slate-500">
            {t("place_duration", "Duration")}
          </p>
          <p className="mt-1 font-semibold text-slate-900 dark:text-white">
            {place.duration || "Flexible"}
          </p>
        </div>
        <div className="rounded-2xl bg-slate-100/70 p-3 dark:bg-white/[0.06]">
          <p className="text-xs uppercase tracking-wide text-slate-500">{t("place_city", "City")}</p>
          <p className="mt-1 font-semibold text-slate-900 dark:text-white">
            {place.city || "Morocco"}
          </p>
        </div>
      </div>
    </section>
  );
}

function AmenitiesList({ amenities, t }) {
  return (
    <section className="rounded-3xl border border-slate-200/70 bg-white/70 p-5 backdrop-blur dark:border-white/10 dark:bg-slate-950/55">
      <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
        {t("place_amenities", "Amenities")}
      </h2>
      <ul className="mt-3 grid grid-cols-1 gap-2 text-sm text-slate-700 dark:text-slate-300 sm:grid-cols-2">
        {amenities.map((a) => (
          <li
            key={a}
            className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 dark:border-white/10 dark:bg-white/[0.05]"
          >
            {a}
          </li>
        ))}
      </ul>
    </section>
  );
}

function MapPreview({ place, t }) {
  const ll = getPlaceLngLat(place);
  const icon = useMemo(
    () =>
      L.divIcon({
        className: "leaflet-div-icon !border-0 !bg-transparent",
        html: '<div style="width:16px;height:16px;border-radius:9999px;border:2px solid #fff;background:#006233;box-shadow:0 2px 12px rgba(0,0,0,0.35)"></div>',
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      }),
    []
  );

  if (!ll) return null;
  return (
    <section className="overflow-hidden rounded-3xl border border-slate-200/70 bg-white/70 p-4 backdrop-blur dark:border-white/10 dark:bg-slate-950/55">
      <h2 className="mb-3 text-lg font-semibold text-slate-900 dark:text-white">
        {t("place_map_preview", "Map preview")}
      </h2>
      <div className="h-64 overflow-hidden rounded-2xl border border-slate-200/70 dark:border-white/10">
        <MapContainer
          center={[ll.lat, ll.lng]}
          zoom={13}
          className="h-full w-full"
          scrollWheelZoom={false}
        >
          <TileLayer
            attribution={DARK_TILE.attribution}
            url={DARK_TILE.url}
            subdomains={DARK_TILE.subdomains}
          />
          <Marker position={[ll.lat, ll.lng]} icon={icon} />
        </MapContainer>
      </div>
    </section>
  );
}

function ActionBar({ place, saved, onToggleSave, t }) {
  return (
    <section className="sticky bottom-4 z-10 rounded-2xl border border-slate-200/80 bg-white/95 p-3 shadow-lg backdrop-blur dark:border-white/10 dark:bg-slate-950/90">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-slate-900 dark:text-white">
          MAD {place.price ?? "--"} <span className="font-normal">{t("place_per_person", "/ person")}</span>
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleSave}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition hover:scale-[1.02] dark:border-white/10 dark:bg-white/[0.06] dark:text-white"
          >
            <Heart
              className="h-4 w-4 text-[#c1272d]"
              fill={saved ? "currentColor" : "none"}
            />
            {saved ? t("place_saved", "Saved") : t("place_save", "Save")}
          </button>
          <button
            type="button"
            className="rounded-full bg-[#006233] px-5 py-2 text-sm font-semibold text-white transition hover:brightness-110 dark:bg-[#2dd36f] dark:text-slate-950"
          >
            {t("place_book_plan", "Book / Plan")}
          </button>
        </div>
      </div>
    </section>
  );
}

export default function PlaceDetailsPage() {
  const { t } = useI18n();
  const { id = "" } = useParams();
  const [place, setPlace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");

    async function load() {
      try {
        const data = await fetchPlaceById(id, { signal: controller.signal });
        if (!data) {
          setPlace(null);
          return;
        }
        setPlace(data);
        recordPlaceView(String(data.id || id));
        trackEvent("PLACE_VIEW", { id: String(data.id || id), source: "PlaceDetailsPage" });
        setSaved(isPlaceSaved(String(data.id || id)));
      } catch (err) {
        if (controller.signal.aborted) return;
        setError(err.message || "Failed to fetch place");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    if (id) load();
    else setLoading(false);
    return () => controller.abort();
  }, [id]);

  const amenities = useMemo(() => {
    if (!place) return [];
    return Array.isArray(place.amenities) && place.amenities.length > 0
      ? place.amenities
      : ["Local guide", "Free cancellation", "Instant confirmation"];
  }, [place]);

  const images = useMemo(() => {
    if (!place) return [];
    return Array.isArray(place.images) ? place.images : [];
  }, [place]);

  const toggleSave = () => {
    if (!place) return;
    const nowSaved = toggleSavedPlace(place);
    trackEvent(nowSaved ? "SAVE_PLACE" : "UNSAVE_PLACE", {
      id: String(place.id),
      source: "PlaceDetailsPage",
    });
    setSaved(nowSaved);
  };

  return (
    <ScrollReveal>
      <div className="space-y-6 pb-8">
        <div className="flex items-center justify-between">
          <Link
            to="/explore"
            className="text-sm font-semibold text-[#006233] underline-offset-4 hover:underline dark:text-[#34d399]"
          >
            ← {t("place_back_explore", "Back to Explore")}
          </Link>
          {id ? (
            <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Place ID: {id}
            </p>
          ) : null}
        </div>

        {loading ? <LoadingSkeleton /> : null}

        {!loading && error ? (
          <section className="rounded-2xl border border-red-200/80 bg-red-50/80 p-5 text-sm text-red-900 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-100">
            {error}
          </section>
        ) : null}

        {!loading && !error && !place ? (
          <section className="rounded-2xl border border-slate-200/80 bg-white/70 p-6 text-sm text-slate-700 dark:border-white/10 dark:bg-slate-950/55 dark:text-slate-300">
            {t("place_not_found", "Place not found.")}
          </section>
        ) : null}

        {!loading && !error && place ? (
          <>
            <ImageGallery images={images} title={place.title} />
            <PlaceHeader place={place} />
            <PlaceInfo place={place} t={t} />
            <AmenitiesList amenities={amenities} t={t} />
            <MapPreview place={place} t={t} />
            <ActionBar place={place} saved={saved} onToggleSave={toggleSave} t={t} />
          </>
        ) : null}
      </div>
    </ScrollReveal>
  );
}
