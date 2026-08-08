import { motion } from 'framer-motion';
import FocusTag from './FocusTag';

export default function MessageBubble({ role, content, focusReason, verdict, isNew }) {
  const isAssistant = role === 'assistant';

  return (
    <motion.div
      className={`flex ${isAssistant ? 'justify-start' : 'justify-end'} mb-3`}
      initial={isNew ? { opacity: 0, y: 8 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
    >
      <div className={`max-w-[85%] md:max-w-[70%] flex flex-col gap-1`}>
        {/* Verdict badge on interviewer messages (for the PREVIOUS answer) */}
        {isAssistant && verdict && (
          <div className="flex items-center gap-1 mb-0.5">
            <VerdictBadge verdict={verdict} />
          </div>
        )}

        {/* Bubble */}
        <div
          className={`px-4 py-3 rounded-xl text-body-md ${
            isAssistant
              ? 'bg-surface-container text-on-surface rounded-tl-sm'
              : 'bg-primary-container text-on-primary rounded-tr-sm'
          }`}
        >
          {content}
        </div>

        {/* Focus tag under interviewer messages */}
        {isAssistant && focusReason && <FocusTag reason={focusReason} />}
      </div>
    </motion.div>
  );
}

function VerdictBadge({ verdict }) {
  const config = {
    strong: { label: 'Strong', icon: 'check_circle', color: 'text-status-success bg-status-success/10' },
    partial: { label: 'Partial', icon: 'remove_circle', color: 'text-status-warning bg-status-warning/10' },
    gap: { label: 'Gap', icon: 'cancel', color: 'text-status-error bg-status-error/10' },
  };

  const c = config[verdict] || config.partial;

  return (
    <span className={`inline-flex items-center gap-1 text-label-caps px-2 py-0.5 rounded-full ${c.color}`}>
      <span className="material-symbols-outlined text-sm">{c.icon}</span>
      {c.label}
    </span>
  );
}
