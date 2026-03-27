import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import L from "leaflet";
import MarkerClusterGroup from "react-leaflet-cluster";
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";
import { getPlaceLngLat } from "../utils/placeCoords";
import { useI18n } from "../i18n/I18nProvider";
import "react-leaflet-cluster/dist/assets/MarkerCluster.css";
import "react-leaflet-cluster/dist/assets/MarkerCluster.Default.css";

const MOROCCO_CENTER = [33.59, -7.62];
const DEFAULT_ZOOM = 5;
const MAP_DEBOUNCE_MS = 120;

/** Dark basemap (OSM data via Carto); keeps Explore visually consistent with dark UI. */
const DARK_TILE = {
  url: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
  attribution:
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
  subdomains: "abcd",
};

function FitBounds({ places }) {
  const map = useMap();

  useEffect(() => {
    const pts = [];
    for (const p of (places || []).slice(0, 200)) {
      const ll = getPlaceLngLat(p);
      if (ll) pts.push(L.latLng(ll.lat, ll.lng));
    }

    if (pts.length === 0) {
      map.setView(MOROCCO_CENTER, DEFAULT_ZOOM);
      return;
    }
    if (pts.length === 1) {
      map.setView(pts[0], 9);
      return;
    }
    const bounds = L.latLngBounds(pts);
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 11 });
  }, [places, map]);

  return null;
}

function MapResize() {
  const map = useMap();
  useEffect(() => {
    const t = window.setTimeout(() => map.invalidateSize(), 100);

    let ro;
    const container = map.getContainer();
    if (container && typeof window.ResizeObserver !== "undefined") {
      ro = new window.ResizeObserver(() => {
        map.invalidateSize();
      });
      ro.observe(container);
    }

    return () => {
      window.clearTimeout(t);
      ro?.disconnect();
    };
  }, [map]);
  return null;
}

function ViewportSync({ places, hoveredId, onHoverPlace }) {
  const map = useMap();

  useEffect(() => {
    let timer = null;

    const syncVisible = () => {
      const bounds = map.getBounds();
      const visible = [];
      for (const place of places) {
        const ll = getPlaceLngLat(place);
        if (!ll) continue;
        if (bounds.contains([ll.lat, ll.lng])) {
          visible.push(String(place.id));
        }
      }

      const visibleSet = new Set(visible);
      for (const place of places) {
        const id = String(place.id);
        const card = document.getElementById(`card-${id}`);
        if (!card) continue;
        card.classList.toggle("ring-1", visibleSet.has(id));
        card.classList.toggle("ring-slate-300", visibleSet.has(id));
        card.classList.toggle("dark:ring-slate-600", visibleSet.has(id));
      }

      if (visible.length > 0 && (!hoveredId || !visibleSet.has(String(hoveredId)))) {
        onHoverPlace?.(visible[0]);
      } else if (visible.length === 0 && hoveredId) {
        onHoverPlace?.(null);
      }
    };

    const debounced = () => {
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(syncVisible, MAP_DEBOUNCE_MS);
    };

    debounced();
    map.on("moveend zoomend", debounced);
    return () => {
      if (timer) window.clearTimeout(timer);
      map.off("moveend zoomend", debounced);
    };
  }, [map, places, hoveredId, onHoverPlace]);

  return null;
}

function PlaceMarker({ place, hoveredId, onHoverPlace, touchMode, t }) {
  const id = String(place.id);
  const ll = getPlaceLngLat(place);
  const active = String(hoveredId) === id;
  const size = touchMode ? 16 : 14;
  const activeScale = touchMode ? 1.28 : 1.2;

  const icon = useMemo(
    () =>
      L.divIcon({
        className: `leaflet-div-icon !border-0 !bg-transparent ${
          active ? "marker-active marker-enter" : "marker-enter"
        }`,
        html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;border:2px solid #fff;background:${
          active ? "#006233" : "#c1272d"
        };box-shadow:${
          active ? "0 0 0 6px rgba(193,39,45,0.2),0 0 14px rgba(193,39,45,0.55)" : "0 2px 8px rgba(0,0,0,0.35)"
        };transform:scale(${
          active ? activeScale : 1
        })"></div>`,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
      }),
    [active, activeScale, size]
  );

  if (!ll) return null;

  return (
    <Marker
      position={[ll.lat, ll.lng]}
      icon={icon}
      eventHandlers={{
        mouseover: () => onHoverPlace?.(id),
        mouseout: () => onHoverPlace?.(null),
        click: () => {
          onHoverPlace?.(id);
          const el = document.getElementById(`card-${id}`);
          if (!el) return;
          el.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
          el.classList.add("ring-2", "ring-red-400");
          window.setTimeout(() => {
            el.classList.remove("ring-2", "ring-red-400");
          }, 1200);
        },
      }}
    >
      <Popup>
        <div className="min-w-[10rem] text-sm text-slate-900">
          <strong className="leading-snug">{place.title}</strong>
          <div className="mt-1 text-xs text-slate-600">
            {String(place.locationLabel || place.city || "")}
          </div>
          <Link
            className="mt-2 inline-block text-xs font-semibold text-[#006233] hover:underline"
            to={`/places/${encodeURIComponent(id)}`}
          >
            {t("view_details", "View details")} →
          </Link>
        </div>
      </Popup>
    </Marker>
  );
}

/**
 * @param {{
 *   places: Array<Record<string, unknown>>,
 *   hoveredId?: string | null,
 *   onHoverPlace?: (id: string | null) => void,
 * }} props
 */
export default function ExploreMap({ places, hoveredId, onHoverPlace }) {
  const { t } = useI18n();
  const [mounted, setMounted] = useState(false);
  const [touchMode, setTouchMode] = useState(false);
  const [mapInstance, setMapInstance] = useState(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const mq =
      typeof window !== "undefined" && window.matchMedia
        ? window.matchMedia("(pointer: coarse)")
        : null;
    if (!mq) return undefined;
    const apply = () => setTouchMode(Boolean(mq.matches));
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  const list = places || [];
  const markerPlaces = useMemo(
    () => list.filter((place) => Boolean(getPlaceLngLat(place))),
    [list]
  );
  const clusterIcon = useMemo(
    () => (cluster) => {
      const count = cluster.getChildCount();
      const size = count < 10 ? 34 : count < 50 ? 40 : 46;
      return L.divIcon({
        html: `<div class="map-cluster-badge">${count}</div>`,
        className: "map-cluster-wrap",
        iconSize: [size, size],
      });
    },
    []
  );

  if (!mounted) {
    return (
      <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-slate-900 shadow-inner dark:border-white/10">
        <div className="relative aspect-[16/10] min-h-[280px] w-full animate-pulse bg-slate-800" />
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-slate-900 shadow-inner dark:border-white/10">
      <div className="relative aspect-[16/10] min-h-[280px] w-full [&_.leaflet-container]:z-0">
        <style>{`
          .marker-enter { animation: marker-fade-in 280ms ease-out; }
          .marker-active { animation: marker-bounce 380ms cubic-bezier(0.2,0.8,0.2,1); }
          .map-cluster-wrap { transition: transform 160ms ease, filter 160ms ease; }
          .map-cluster-wrap:hover { transform: scale(1.08); filter: drop-shadow(0 0 8px rgba(56, 189, 248, 0.45)); }
          .map-cluster-badge {
            width: 100%;
            height: 100%;
            border-radius: 9999px;
            display: grid;
            place-items: center;
            color: #fff;
            font-weight: 700;
            font-size: 12px;
            border: 2px solid rgba(255,255,255,0.9);
            background: radial-gradient(circle at 30% 30%, #22d3ee, #0f172a 62%);
            box-shadow: 0 6px 18px rgba(0,0,0,0.35);
          }
          @keyframes marker-fade-in { from { opacity: 0; transform: scale(0.86); } to { opacity: 1; transform: scale(1); } }
          @keyframes marker-bounce { 0% { transform: scale(0.86) translateY(0); } 55% { transform: scale(1.18) translateY(-1px); } 100% { transform: scale(1); } }
        `}</style>
        <MapContainer
          center={MOROCCO_CENTER}
          zoom={DEFAULT_ZOOM}
          className="absolute inset-0 z-0 h-full w-full rounded-3xl"
          scrollWheelZoom
          zoomAnimation
          markerZoomAnimation
          whenReady={(event) => setMapInstance(event.target)}
        >
          <TileLayer
            attribution={DARK_TILE.attribution}
            url={DARK_TILE.url}
            subdomains={DARK_TILE.subdomains}
          />
          <FitBounds places={list} />
          <MapResize />
          <ViewportSync
            places={markerPlaces}
            hoveredId={hoveredId}
            onHoverPlace={onHoverPlace}
          />
          <MarkerClusterGroup
            chunkedLoading
            disableClusteringAtZoom={10}
            spiderfyOnMaxZoom
            showCoverageOnHover={false}
            iconCreateFunction={clusterIcon}
            eventHandlers={{
              clusterclick: (event) => {
                event?.originalEvent?.preventDefault?.();
                const bounds = event.layer.getBounds();
                mapInstance?.fitBounds(bounds, {
                  padding: [60, 60],
                  animate: true,
                  duration: 0.45,
                });
              },
            }}
          >
            {markerPlaces.map((place) => (
              <PlaceMarker
                key={String(place.id)}
                place={place}
                hoveredId={hoveredId}
                onHoverPlace={onHoverPlace}
                touchMode={touchMode}
                t={t}
              />
            ))}
          </MarkerClusterGroup>
        </MapContainer>
        <button
          type="button"
          onClick={() => {
            if (!mapInstance) return;
            if (markerPlaces.length === 0) {
              mapInstance.setView(MOROCCO_CENTER, DEFAULT_ZOOM, {
                animate: true,
                duration: 0.4,
              });
              return;
            }
            if (markerPlaces.length === 1) {
              const ll = getPlaceLngLat(markerPlaces[0]);
              if (ll) {
                mapInstance.setView([ll.lat, ll.lng], 9, {
                  animate: true,
                  duration: 0.45,
                });
              }
              return;
            }
            const pts = markerPlaces
              .map((p) => getPlaceLngLat(p))
              .filter(Boolean)
              .map((ll) => [ll.lat, ll.lng]);
            if (pts.length > 1) {
              mapInstance.fitBounds(L.latLngBounds(pts), {
                padding: [50, 50],
                animate: true,
                duration: 0.45,
              });
            }
          }}
          className="absolute right-3 top-3 z-[500] rounded-full border border-white/25 bg-slate-900/80 px-3 py-1 text-[11px] font-semibold text-white shadow backdrop-blur-sm transition hover:bg-slate-800"
        >
          {t("map_reset_view", "Reset view")}
        </button>
        <div className="pointer-events-none absolute left-3 top-3 z-[500] rounded-full bg-slate-950/80 px-3 py-1 text-xs font-semibold text-white shadow backdrop-blur-sm">
          {t("map_interactive", "Interactive map")} · {list.length} result
          {list.length === 1 ? "" : "s"}
        </div>
        <p className="pointer-events-none absolute bottom-3 left-3 right-3 z-[500] text-center text-[11px] text-slate-300/95">
          {t("map_zoom_hint", "Zoom and click markers to explore places.")}
        </p>
        {markerPlaces.length === 0 ? (
          <div className="pointer-events-none absolute inset-x-6 bottom-10 z-[500] rounded-xl border border-white/15 bg-slate-950/65 px-4 py-2 text-center text-xs text-slate-300 backdrop-blur-sm">
            {t("map_no_coordinates", "No map coordinates found for these results.")}
          </div>
        ) : null}
      </div>
    </div>
  );
}
