export default function MapView({ places }) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200/70 bg-white/75 p-6 opacity-95 backdrop-blur dark:border-white/10 dark:bg-slate-950/55">
      <div className="font-semibold">Map placeholder</div>
      <div className="mt-2 text-sm opacity-70">
        Pins: {Array.isArray(places) ? places.length : 0}. (Stub)
      </div>
    </div>
  );
}
