import { motion } from 'framer-motion';

export default function CandidateSelect({ candidates, onSelect, loading }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
      {candidates.map((c, i) => {
        const { member, signals } = c;
        const completionPct = Math.round((signals.missionsCompleted / 31) * 100);

        return (
          <motion.button
            key={member.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05, duration: 0.3 }}
            onClick={() => onSelect(c)}
            disabled={loading}
            className="feature-card bg-surface-gray border border-border-subtle rounded-xl p-4 flex flex-col gap-3 items-start text-left cursor-pointer hover:border-primary-container disabled:opacity-50 disabled:cursor-wait w-full"
          >
            {/* Name + Role */}
            <div className="flex items-center justify-between w-full">
              <div>
                <h3 className="text-headline-md text-on-surface">{member.name}</h3>
                <p className="text-body-md text-on-surface-variant">{member.jobRole}</p>
              </div>
              <div className="flex flex-col items-end">
                <span className="text-label-caps text-primary-container">{completionPct}%</span>
                <span className="text-label-code text-on-surface-variant">complete</span>
              </div>
            </div>

            {/* Progress bar */}
            <div className="w-full h-1.5 bg-surface-container-high rounded-full overflow-hidden">
              <div
                className="h-full bg-primary-container rounded-full transition-all duration-300"
                style={{ width: `${completionPct}%` }}
              />
            </div>

            {/* Details row */}
            <div className="flex gap-4 text-label-code text-on-surface-variant">
              <span>{member.yearsExperience}y exp</span>
              <span>{member.education}</span>
            </div>

            {/* Signals strip */}
            <div className="flex gap-2 flex-wrap">
              <span className="text-label-caps bg-surface-container text-on-surface-variant px-2 py-0.5 rounded-full border border-border-subtle">
                {signals.commitDays}d committed
              </span>
              <span className="text-label-caps bg-surface-container text-on-surface-variant px-2 py-0.5 rounded-full border border-border-subtle">
                {signals.missionsFirstTry} first-try
              </span>
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}
