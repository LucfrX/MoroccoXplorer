import { useEffect, useRef } from "react";
import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function MainLayout({ darkMode, setDarkMode }) {
  const bg1Ref = useRef(null);
  const bg2Ref = useRef(null);
  const bg3Ref = useRef(null);
  const bg4Ref = useRef(null);

  useEffect(() => {
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")
      ?.matches;
    if (reduceMotion) return;

    let rafId = 0;
    const update = () => {
      const y = window.scrollY || 0;

      // Subtle parallax. Keep it small to avoid feeling "cheap".
      if (bg1Ref.current) {
        bg1Ref.current.style.transform = `translate3d(0, ${y * 0.02}px, 0)`;
      }
      if (bg2Ref.current) {
        bg2Ref.current.style.transform = `translate3d(0, ${y * 0.012}px, 0)`;
      }
      if (bg3Ref.current) {
        bg3Ref.current.style.transform = `translate3d(0, ${y * 0.016}px, 0)`;
      }
      if (bg4Ref.current) {
        bg4Ref.current.style.transform = `translate3d(0, ${y * 0.01}px, 0)`;
      }
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    update();

    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="relative min-h-screen text-slate-900 dark:text-slate-100">
      {/* Morocco-themed background decorations (fixed, blurred, and non-interactive). */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        {/* Light: brand wash. Dark: deep base so panels read as glass, not white. */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#c1272d]/22 via-slate-100/40 to-[#006233]/18 dark:from-[#020617] dark:via-[#0a1628] dark:to-[#020617]" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-slate-200/30 dark:from-transparent dark:via-slate-950/35 dark:to-slate-950/75" />

        <div
          ref={bg1Ref}
          style={{ willChange: "transform" }}
          className="absolute -top-28 -left-28 h-80 w-80 rounded-full bg-[url('/mx-morocco-bg-1.png')] bg-cover opacity-55 blur-xl dark:opacity-[0.18]"
        />
        <div
          ref={bg4Ref}
          style={{ willChange: "transform" }}
          className="absolute top-36 right-[-140px] h-[38rem] w-[38rem] rounded-full bg-[url('/mx-morocco-bg-4.png')] bg-cover opacity-40 blur-xl dark:opacity-[0.14]"
        />
        <div
          ref={bg3Ref}
          style={{ willChange: "transform" }}
          className="absolute bottom-[-260px] left-8 h-[38rem] w-[38rem] rounded-full bg-[url('/mx-morocco-bg-3.png')] bg-cover opacity-40 blur-xl dark:opacity-[0.14]"
        />

        {/* Extra middle layer to make the pattern feel richer. */}
        <div
          ref={bg2Ref}
          style={{ willChange: "transform" }}
          className="absolute inset-x-0 top-10 mx-auto h-[28rem] w-[28rem] rounded-full bg-[url('/mx-morocco-bg-2.png')] bg-cover opacity-22 blur-2xl dark:opacity-[0.1]"
        />
        {/* Dark: mute bright photo highlights so the page stays deep slate, not milky */}
        <div className="absolute inset-0 hidden bg-gradient-to-b from-slate-950/25 via-slate-950/45 to-slate-950/80 dark:block" />
      </div>

      <Navbar darkMode={darkMode} setDarkMode={setDarkMode} />
      <main className="mx-auto w-full max-w-6xl px-4 pt-20 pb-6">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
