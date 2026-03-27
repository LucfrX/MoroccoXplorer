import ScrollReveal from "../components/ScrollReveal";

export default function PlannerPage() {
  return (
    <ScrollReveal>
      <section className="rounded-xl border border-slate-200/70 bg-white/75 p-6 opacity-95 backdrop-blur dark:border-white/10 dark:bg-slate-950/55">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          AI Planner
        </h1>
        <p className="mt-2 text-sm opacity-70">
          Coming soon (smart itinerary builder).
        </p>
      </section>
    </ScrollReveal>
  );
}

