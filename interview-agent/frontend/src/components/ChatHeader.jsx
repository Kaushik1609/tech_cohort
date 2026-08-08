export default function ChatHeader({ candidate, questionsAsked, children }) {
  const name = candidate?.member?.name || 'Candidate';
  const role = candidate?.member?.jobRole || '';

  return (
    <div className="sticky top-0 z-40 bg-surface-container-lowest border-b border-border-subtle">
      <div className="flex items-center justify-between px-4 h-14 max-w-4xl mx-auto">
        <div className="flex items-center gap-3">
          {/* Avatar circle */}
          <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary flex items-center justify-center text-label-caps">
            {name.charAt(0)}
          </div>
          <div>
            <h2 className="text-body-md font-bold text-on-surface leading-tight">{name}</h2>
            <p className="text-label-code text-on-surface-variant leading-tight">{role}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {/* Question counter */}
          <div className="flex items-center gap-1 bg-surface-container px-2 py-1 rounded-full border border-border-subtle">
            <span className="material-symbols-outlined text-primary-container text-base">quiz</span>
            <span className="text-label-caps text-on-surface-variant">{questionsAsked}</span>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
