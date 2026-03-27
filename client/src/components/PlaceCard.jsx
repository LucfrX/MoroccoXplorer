import { Link } from "react-router-dom";

export default function PlaceCard({ place }) {
  return (
    <article className="rounded-xl border border-slate-200/70 bg-white/75 p-4 opacity-95 backdrop-blur dark:border-white/10 dark:bg-slate-950/55">
      <div className="font-semibold">{place?.name || "Place"}</div>
      <div className="mt-2 text-sm opacity-70">Coming soon details.</div>
      {place?.id ? (
        <Link className="mt-3 inline-block text-sm underline" to={`/places/${place.id}`}>
          Open details
        </Link>
      ) : null}
    </article>
  );
}
