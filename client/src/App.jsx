import { Suspense, lazy, useLayoutEffect, useState } from "react";
import { Route, Routes } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";

const HomePage = lazy(() => import("./pages/HomePage"));
const ExplorePage = lazy(() => import("./pages/ExplorePage"));
const PlaceDetailsPage = lazy(() => import("./pages/PlaceDetailsPage"));
const ChatPage = lazy(() => import("./pages/ChatPage"));
const CulturePage = lazy(() => import("./pages/CulturePage"));
const PlannerPage = lazy(() => import("./pages/PlannerPage"));
const ExperiencesPage = lazy(() => import("./pages/ExperiencesPage"));
const FavoritesPage = lazy(() => import("./pages/FavoritesPage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));

export default function App() {
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("mx-theme") === "dark"
  );

  useLayoutEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    localStorage.setItem("mx-theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  return (
    <>
      <Routes>
        <Route
          element={<MainLayout darkMode={darkMode} setDarkMode={setDarkMode} />}
        >
          <Route
            path="/"
            element={
              <Suspense fallback={<div className="p-4 text-sm">Loading...</div>}>
                <HomePage />
              </Suspense>
            }
          />
          <Route
            path="/explore"
            element={
              <Suspense fallback={<div className="p-4 text-sm">Loading...</div>}>
                <ExplorePage />
              </Suspense>
            }
          />
          <Route
            path="/planner"
            element={
              <Suspense fallback={<div className="p-4 text-sm">Loading...</div>}>
                <PlannerPage />
              </Suspense>
            }
          />
          <Route
            path="/places/:id"
            element={
              <Suspense fallback={<div className="p-4 text-sm">Loading...</div>}>
                <PlaceDetailsPage />
              </Suspense>
            }
          />
          <Route
            path="/chat"
            element={
              <Suspense fallback={<div className="p-4 text-sm">Loading...</div>}>
                <ChatPage />
              </Suspense>
            }
          />
          <Route
            path="/culture"
            element={
              <Suspense fallback={<div className="p-4 text-sm">Loading...</div>}>
                <CulturePage />
              </Suspense>
            }
          />
          <Route
            path="/experiences"
            element={
              <Suspense fallback={<div className="p-4 text-sm">Loading...</div>}>
                <ExperiencesPage />
              </Suspense>
            }
          />
          <Route
            path="/favorites"
            element={
              <Suspense fallback={<div className="p-4 text-sm">Loading...</div>}>
                <FavoritesPage />
              </Suspense>
            }
          />
          <Route
            path="/about"
            element={
              <Suspense fallback={<div className="p-4 text-sm">Loading...</div>}>
                <AboutPage />
              </Suspense>
            }
          />
        </Route>
      </Routes>
    </>
  );
}
