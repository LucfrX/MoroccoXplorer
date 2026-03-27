import ScrollReveal from "../components/ScrollReveal";

export default function ChatPage() {
  return (
    <ScrollReveal>
      <section className="rounded-xl border border-slate-200/70 bg-white/75 p-6 opacity-95 backdrop-blur dark:border-white/10 dark:bg-slate-950/55">
        <h1 className="text-2xl font-bold">AI Chat</h1>
        <p className="mt-2 text-sm opacity-70">
          Coming soon (chat UI + itinerary generation).
        </p>
      </section>
    </ScrollReveal>
  );
}
