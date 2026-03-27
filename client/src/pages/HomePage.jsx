import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { fetchPlaces } from "../api/placesApi";
import { fetchRandomCity } from "../api/citiesApi";
import AnimatedSection from "../components/home/AnimatedSection";
import CarouselSection from "../components/home/CarouselSection";
import HeroSection from "../components/home/HeroSection";
import PlanningCtaSection from "../components/home/PlanningCtaSection";
import RecentlyViewedSection from "../components/home/RecentlyViewedSection";
import { CATEGORY_PILLS } from "../data/categories";
import { addRecentSearch, getRecentPlaceIds } from "../utils/personalization";
import { trackEvent } from "../utils/analytics";
import { useI18n } from "../i18n/I18nProvider";

export default function HomePage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const inputRef = useRef(null);

  const [query, setQuery] = useState("");
  const [categoryPreset, setCategoryPreset] = useState("");
  const [nearCity, setNearCity] = useState("Morocco");
  const [nearCityLoading, setNearCityLoading] = useState(true);
  const [personalVersion, setPersonalVersion] = useState(0);

  const [interestItems, setInterestItems] = useState([]);
  const [pickedItems, setPickedItems] = useState([]);
  const [nearCityItems, setNearCityItems] = useState([]);
  const [inspirationItems, setInspirationItems] = useState([]);
  const [coastItems, setCoastItems] = useState([]);
  const [landmarkItems, setLandmarkItems] = useState([]);
  const [placeIndex, setPlaceIndex] = useState({});

  const [interestLoading, setInterestLoading] = useState(true);
  const [pickedLoading, setPickedLoading] = useState(true);
  const [nearLoading, setNearLoading] = useState(true);
  const [inspoLoading, setInspoLoading] = useState(true);
  const [coastLoading, setCoastLoading] = useState(true);
  const [landmarkLoading, setLandmarkLoading] = useState(true);

  const bumpPersonal = () => setPersonalVersion((v) => v + 1);

  const onPickCategory = (value) => {
    setCategoryPreset(value);
    setQuery(value);
    window.requestAnimationFrame(() => inputRef.current?.focus());
  };

  const onSearchInputChange = (e) => {
    const v = e.target.value;
    setQuery(v);
    const matchesPreset = CATEGORY_PILLS.some((c) => c.value === v);
    setCategoryPreset(matchesPreset ? v : "__typed__");
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    addRecentSearch(query);
    trackEvent("SEARCH_QUERY", { query: query.trim(), source: "HomePage" });
    navigate(`/explore?query=${encodeURIComponent(query)}`);
  };

  useEffect(() => {
    let cancelled = false;
    setNearCityLoading(true);

    const pickCity = async () => {
      try {
        const data = await fetchRandomCity();
        if (!cancelled && data?.city) setNearCity(data.city);
        else if (!cancelled) setNearCity("Morocco");
      } catch {
        if (!cancelled) setNearCity("Morocco");
      } finally {
        if (!cancelled) setNearCityLoading(false);
      }
    };

    if (location.pathname === "/") pickCity();

    return () => {
      cancelled = true;
    };
  }, [location.pathname]);

  useEffect(() => {
    const ac = new AbortController();
    (async () => {
      try {
        const data = await fetchPlaces(
          { category: "interest", limit: "6" },
          { signal: ac.signal }
        );
        setInterestItems(data.data || []);
      } catch {
        setInterestItems([]);
      } finally {
        setInterestLoading(false);
      }
    })();
    return () => ac.abort();
  }, []);

  useEffect(() => {
    const ac = new AbortController();
    (async () => {
      try {
        const data = await fetchPlaces(
          { category: "picked", limit: "6" },
          { signal: ac.signal }
        );
        setPickedItems(data.data || []);
      } catch {
        setPickedItems([]);
      } finally {
        setPickedLoading(false);
      }
    })();
    return () => ac.abort();
  }, []);

  useEffect(() => {
    if (nearCityLoading) return;
    setNearLoading(true);
    const ac = new AbortController();
    (async () => {
      try {
        let data = await fetchPlaces(
          { city: nearCity, limit: "6" },
          { signal: ac.signal }
        );
        let rows = data.data || [];
        if (rows.length === 0) {
          data = await fetchPlaces(
            { category: "nearby", limit: "6" },
            { signal: ac.signal }
          );
          rows = data.data || [];
        }
        setNearCityItems(rows);
      } catch {
        setNearCityItems([]);
      } finally {
        setNearLoading(false);
      }
    })();
    return () => ac.abort();
  }, [nearCity, nearCityLoading]);

  useEffect(() => {
    const ac = new AbortController();
    (async () => {
      try {
        const data = await fetchPlaces(
          { category: "itineraries", limit: "3" },
          { signal: ac.signal }
        );
        setInspirationItems(data.data || []);
      } catch {
        setInspirationItems([]);
      } finally {
        setInspoLoading(false);
      }
    })();
    return () => ac.abort();
  }, []);

  useEffect(() => {
    const ac = new AbortController();
    (async () => {
      try {
        const data = await fetchPlaces(
          { category: "coast", limit: "3" },
          { signal: ac.signal }
        );
        setCoastItems(data.data || []);
      } catch {
        setCoastItems([]);
      } finally {
        setCoastLoading(false);
      }
    })();
    return () => ac.abort();
  }, []);

  useEffect(() => {
    const ac = new AbortController();
    (async () => {
      try {
        const data = await fetchPlaces(
          { category: "landmarks", limit: "3" },
          { signal: ac.signal }
        );
        setLandmarkItems(data.data || []);
      } catch {
        setLandmarkItems([]);
      } finally {
        setLandmarkLoading(false);
      }
    })();
    return () => ac.abort();
  }, []);

  const recentDeps = useMemo(
    () => `${location.pathname}|${personalVersion}`,
    [location.pathname, personalVersion]
  );

  useEffect(() => {
    const ids = getRecentPlaceIds();
    if (ids.length === 0) {
      setPlaceIndex({});
      return;
    }
    const ac = new AbortController();
    (async () => {
      try {
        const data = await fetchPlaces(
          { ids: ids.join(",") },
          { signal: ac.signal }
        );
        const idx = {};
        for (const p of data.data || []) {
          idx[p.id] = p;
        }
        setPlaceIndex(idx);
      } catch {
        setPlaceIndex({});
      }
    })();
    return () => ac.abort();
  }, [recentDeps]);

  const sectionGap = "space-y-20 md:space-y-28";

  return (
    <div className={sectionGap}>
      <AnimatedSection>
        <HeroSection
          inputRef={inputRef}
          query={query}
          categoryPreset={categoryPreset}
          onPickCategory={onPickCategory}
          onSearchInputChange={onSearchInputChange}
          onSearchSubmit={handleSearchSubmit}
        />
      </AnimatedSection>

      <AnimatedSection delay={0.05}>
        <RecentlyViewedSection
          placeIndex={placeIndex}
          refreshKey={personalVersion}
          onSavedChange={bumpPersonal}
        />
      </AnimatedSection>

      <AnimatedSection delay={0.05}>
        {interestLoading ? (
          <section className="space-y-6">
            <div className="h-4 w-24 animate-pulse rounded-md bg-slate-200/90 dark:bg-slate-800" />
            <div className="h-9 max-w-md animate-pulse rounded-lg bg-slate-200/90 dark:bg-slate-800" />
            <div className="h-4 max-w-lg animate-pulse rounded bg-slate-200/80 dark:bg-slate-800" />
            <div className="flex gap-4 overflow-hidden pt-2">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-[22rem] min-w-[280px] max-w-[280px] shrink-0 animate-pulse rounded-[1.25rem] bg-slate-200/80 dark:bg-slate-800"
                />
              ))}
            </div>
          </section>
        ) : (
          <CarouselSection
            kicker={t("by_interest", "By interest")}
            title={t("find_things_to_do", "Find things to do")}
            subtitle={t(
              "find_things_to_do_subtitle",
              "Start with a vibe - medinas, desert, food, or family-friendly plans."
            )}
            items={interestItems}
            seeAllCategory="interest"
            onSavedChange={bumpPersonal}
          />
        )}
      </AnimatedSection>

      <AnimatedSection delay={0.06}>
        {pickedLoading ? (
          <section className="space-y-6">
            <div className="h-4 w-24 animate-pulse rounded-md bg-slate-200/90 dark:bg-slate-800" />
            <div className="h-9 max-w-md animate-pulse rounded-lg bg-slate-200/90 dark:bg-slate-800" />
            <div className="flex gap-4 overflow-hidden pt-2">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-[22rem] min-w-[280px] max-w-[280px] shrink-0 animate-pulse rounded-[1.25rem] bg-slate-200/80 dark:bg-slate-800"
                />
              ))}
            </div>
          </section>
        ) : (
          <CarouselSection
            kicker={t("picked_for_you", "Picked for you")}
            title={t("you_might_like", "You might like these")}
            subtitle={t(
              "you_might_like_subtitle",
              "Popular routes travelers save again and again."
            )}
            items={pickedItems}
            seeAllCategory="picked"
            onSavedChange={bumpPersonal}
          />
        )}
      </AnimatedSection>

      <AnimatedSection delay={0.07}>
        {nearCityLoading || nearLoading ? (
          <section className="space-y-6">
            <div className="h-4 w-24 animate-pulse rounded-md bg-slate-200/90 dark:bg-slate-800" />
            <div className="h-9 max-w-md animate-pulse rounded-lg bg-slate-200/90 dark:bg-slate-800" />
            <div className="h-4 max-w-lg animate-pulse rounded bg-slate-200/80 dark:bg-slate-800" />
            <div className="flex gap-4 overflow-hidden pt-2">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-[22rem] min-w-[280px] max-w-[280px] shrink-0 animate-pulse rounded-[1.25rem] bg-slate-200/80 dark:bg-slate-800"
                />
              ))}
            </div>
          </section>
        ) : (
          <CarouselSection
            kicker={t("near_you", "Near you")}
            title={t("around_city", "Around {city}").replace("{city}", nearCity)}
            subtitle={t(
              "around_city_subtitle",
              "Ideas tuned to a place that refreshes when you return home."
            )}
            items={nearCityItems}
            seeAllCategory="nearby"
            onSavedChange={bumpPersonal}
          />
        )}
      </AnimatedSection>

      <AnimatedSection delay={0.08}>
        {inspoLoading ? (
          <section className="space-y-6">
            <div className="h-4 w-24 animate-pulse rounded-md bg-slate-200/90 dark:bg-slate-800" />
            <div className="h-9 max-w-md animate-pulse rounded-lg bg-slate-200/90 dark:bg-slate-800" />
            <div className="flex gap-4 overflow-hidden pt-2">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-[22rem] min-w-[280px] max-w-[280px] shrink-0 animate-pulse rounded-[1.25rem] bg-slate-200/80 dark:bg-slate-800"
                />
              ))}
            </div>
          </section>
        ) : (
          <CarouselSection
            kicker={t("itineraries", "Itineraries")}
            title={t("inspiration_title", "Inspiration to get you going")}
            subtitle={t(
              "inspiration_subtitle",
              "Short plans you can adapt - no overwhelm, just momentum."
            )}
            items={inspirationItems}
            seeAllCategory="itineraries"
            onSavedChange={bumpPersonal}
          />
        )}
      </AnimatedSection>

      <AnimatedSection delay={0.09}>
        {coastLoading ? (
          <section className="space-y-6">
            <div className="h-4 w-24 animate-pulse rounded-md bg-slate-200/90 dark:bg-slate-800" />
            <div className="h-9 max-w-md animate-pulse rounded-lg bg-slate-200/90 dark:bg-slate-800" />
            <div className="flex gap-4 overflow-hidden pt-2">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-[22rem] min-w-[280px] max-w-[280px] shrink-0 animate-pulse rounded-[1.25rem] bg-slate-200/80 dark:bg-slate-800"
                />
              ))}
            </div>
          </section>
        ) : (
          <CarouselSection
            kicker={t("coast", "Coast")}
            title={t("beyond_beach", "Beyond the beach")}
            subtitle={t(
              "beyond_beach_subtitle",
              "Atlantic towns, markets, and quiet mornings by the sea."
            )}
            items={coastItems}
            seeAllCategory="coast"
            onSavedChange={bumpPersonal}
          />
        )}
      </AnimatedSection>

      <AnimatedSection delay={0.1}>
        {landmarkLoading ? (
          <section className="space-y-6">
            <div className="h-4 w-24 animate-pulse rounded-md bg-slate-200/90 dark:bg-slate-800" />
            <div className="h-9 max-w-md animate-pulse rounded-lg bg-slate-200/90 dark:bg-slate-800" />
            <div className="flex gap-4 overflow-hidden pt-2">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-[22rem] min-w-[280px] max-w-[280px] shrink-0 animate-pulse rounded-[1.25rem] bg-slate-200/80 dark:bg-slate-800"
                />
              ))}
            </div>
          </section>
        ) : (
          <CarouselSection
            kicker={t("landmarks", "Landmarks")}
            title={t("iconic_places", "Iconic places you need to see")}
            subtitle={t(
              "iconic_places_subtitle",
              "The names you know - with room to wander off-script."
            )}
            items={landmarkItems}
            seeAllCategory="landmarks"
            onSavedChange={bumpPersonal}
          />
        )}
      </AnimatedSection>

      <AnimatedSection delay={0.1}>
        <PlanningCtaSection />
      </AnimatedSection>
    </div>
  );
}
