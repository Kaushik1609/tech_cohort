const FEATURES = [
  {
    icon: 'architecture',
    title: 'Grounded in your real progress',
    desc: 'We index your actual codebase and architecture docs. The AI asks questions based solely on your specific implementations.',
  },
  {
    icon: 'route',
    title: 'Adapts as you answer',
    desc: 'Dynamic follow-ups probe the depth of your knowledge. If you give a shallow answer, it digs deeper immediately.',
  },
  {
    icon: 'fact_check',
    title: 'Structured feedback at the end',
    desc: 'No vague platitudes. Receive a quantitative breakdown of your systemic design choices, error handling, and security posture.',
  },
];

export default function FeatureCards() {
  return (
    <section className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full pb-12">
      {FEATURES.map((f) => (
        <div
          key={f.icon}
          className="feature-card bg-surface-gray border border-border-subtle rounded-xl p-4 flex flex-col gap-2 items-start"
        >
          <div className="w-10 h-10 border border-border-subtle rounded flex items-center justify-center text-primary-container mb-2 bg-surface-container-lowest">
            <span className="material-symbols-outlined">{f.icon}</span>
          </div>
          <h3 className="text-headline-md text-on-surface">{f.title}</h3>
          <p className="text-body-md text-on-surface-variant">{f.desc}</p>
        </div>
      ))}
    </section>
  );
}
