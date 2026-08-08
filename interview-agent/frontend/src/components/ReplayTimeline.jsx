import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ReplayTimeline({ transcript }) {
  if (!transcript || transcript.length === 0) return null;

  // Group transcript into Q&A pairs (interviewer question + candidate answer)
  const pairs = [];
  let current = null;

  for (const entry of transcript) {
    if (entry.role === 'assistant') {
      if (current) pairs.push(current);
      current = { question: entry, answer: null };
    } else if (entry.role === 'user' && current) {
      current.answer = entry;
    }
  }
  if (current) pairs.push(current);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2 mb-2">
        <span className="material-symbols-outlined text-on-surface-variant">history</span>
        <h3 className="text-headline-md text-on-surface">Interview Replay</h3>
      </div>
      {pairs.map((pair, i) => (
        <ReplayRow key={i} index={i + 1} pair={pair} />
      ))}
    </div>
  );
}

function ReplayRow({ index, pair }) {
  const [expanded, setExpanded] = useState(false);
  const { question, answer } = pair;

  const verdictConfig = {
    strong: { label: 'Strong', color: 'text-status-success bg-status-success/10' },
    partial: { label: 'Partial', color: 'text-status-warning bg-status-warning/10' },
    gap: { label: 'Gap', color: 'text-status-error bg-status-error/10' },
  };

  // The verdict on this row comes from the NEXT interviewer message (which evaluates this answer)
  // But we store it on the assistant message that follows
  const verdict = question?.verdict;
  const vc = verdictConfig[verdict];
  const focusReason = question?.focusReason;

  return (
    <div className="border border-border-subtle rounded-xl overflow-hidden bg-surface-gray">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full px-4 py-3 flex items-center justify-between text-left cursor-pointer hover:bg-surface-container transition-colors"
      >
        <div className="flex items-center gap-3">
          <span className="text-label-caps text-on-surface-variant w-6">Q{index}</span>
          {vc && (
            <span className={`text-label-caps px-2 py-0.5 rounded-full ${vc.color}`}>
              {vc.label}
            </span>
          )}
          {focusReason && (
            <span className="text-label-code text-on-surface-variant hidden md:inline">
              {focusReason}
            </span>
          )}
        </div>
        <span className={`material-symbols-outlined text-on-surface-variant transition-transform ${expanded ? 'rotate-180' : ''}`}>
          expand_more
        </span>
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 flex flex-col gap-3 border-t border-border-subtle pt-3">
              {/* Interviewer question */}
              <div>
                <span className="text-label-caps text-on-surface-variant">Question</span>
                <p className="text-body-md text-on-surface mt-1">{question?.content}</p>
              </div>
              {/* Candidate answer */}
              {answer && (
                <div>
                  <span className="text-label-caps text-on-surface-variant">Answer</span>
                  <p className="text-body-md text-on-surface-variant mt-1">{answer.content}</p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
