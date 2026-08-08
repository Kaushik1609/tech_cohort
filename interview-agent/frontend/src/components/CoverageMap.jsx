import { motion } from 'framer-motion';

const MODULE_LABELS = [
  'Env & Tooling',
  'Data',
  'Embeddings',
  'LLM Core',
  'Chatbot',
  'Agentic',
  'Eval & Deploy',
  'Production',
];

export default function CoverageMap({ modulesCovered = new Set(), activeModule }) {
  return (
    <div className="px-4 py-3 max-w-4xl mx-auto">
      <div className="flex items-center gap-1 mb-1">
        <span className="material-symbols-outlined text-on-surface-variant text-base">map</span>
        <span className="text-label-caps text-on-surface-variant">Coverage</span>
      </div>
      <div className="flex gap-1">
        {MODULE_LABELS.map((label, i) => {
          const moduleN = i + 1;
          const isCovered = modulesCovered.has(moduleN);
          const isActive = activeModule === moduleN;

          let bgClass = 'bg-surface-container-high'; // upcoming
          if (isActive) bgClass = 'bg-primary-container';
          else if (isCovered) bgClass = 'bg-primary-fixed-dim';

          return (
            <motion.div
              key={moduleN}
              className={`flex-1 rounded-sm overflow-hidden ${bgClass} transition-colors duration-300`}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: i * 0.05, duration: 0.3 }}
              title={`Module ${moduleN}: ${label}`}
            >
              <div className="h-2" />
            </motion.div>
          );
        })}
      </div>
      <div className="flex justify-between mt-1">
        <span className="text-label-code text-on-surface-variant">M1</span>
        <span className="text-label-code text-on-surface-variant">M8</span>
      </div>
    </div>
  );
}
