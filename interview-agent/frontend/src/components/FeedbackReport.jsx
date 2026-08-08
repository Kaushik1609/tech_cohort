export default function FeedbackReport({ feedback }) {
  if (!feedback) return null;

  return (
    <div className="flex flex-col gap-6">
      {/* Summary */}
      <div className="bg-surface-gray border border-border-subtle rounded-xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <span className="material-symbols-outlined text-primary-container">summarize</span>
          <h3 className="text-headline-md text-on-surface">Summary</h3>
        </div>
        <p className="text-body-lg text-on-surface">{feedback.summary}</p>
      </div>

      {/* Strengths */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <span className="material-symbols-outlined text-status-success">trending_up</span>
          <h3 className="text-headline-md text-on-surface">Strengths</h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {feedback.strengths?.map((s, i) => (
            <span
              key={i}
              className="text-label-code bg-status-success/10 text-status-success px-3 py-1.5 rounded-full border border-status-success/20"
            >
              {s}
            </span>
          ))}
        </div>
      </div>

      {/* Gaps */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <span className="material-symbols-outlined text-status-error">trending_down</span>
          <h3 className="text-headline-md text-on-surface">Gaps</h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {feedback.gaps?.map((g, i) => (
            <span
              key={i}
              className="text-label-code bg-status-error/10 text-status-error px-3 py-1.5 rounded-full border border-status-error/20"
            >
              {g}
            </span>
          ))}
        </div>
      </div>

      {/* Next Steps */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <span className="material-symbols-outlined text-primary-container">checklist</span>
          <h3 className="text-headline-md text-on-surface">Next Steps</h3>
        </div>
        <div className="flex flex-col gap-2">
          {feedback.next?.map((n, i) => (
            <label
              key={i}
              className="flex items-start gap-3 bg-surface-gray border border-border-subtle rounded-xl px-4 py-3 cursor-pointer hover:border-primary-container transition-colors"
            >
              <input
                type="checkbox"
                className="mt-1 accent-primary-container"
              />
              <span className="text-body-md text-on-surface">{n}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
