import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

export default function Hero() {
  const navigate = useNavigate();

  return (
    <motion.section
      className="flex flex-col items-center justify-center text-center py-12 gap-4 mt-8"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
    >
      <h1 className="text-headline-lg-mobile md:text-headline-lg max-w-2xl text-on-surface">
        Your AI Technical Interviewer
      </h1>
      <p className="text-body-lg text-on-surface-variant max-w-xl">
        Technical interviews grounded in what you actually built. Utilitarian,
        rigorous, and completely devoid of fluff.
      </p>
      <div className="mt-4">
        <button
          onClick={() => navigate('/select')}
          className="bg-primary-container text-on-primary text-body-lg px-8 py-3 rounded-lg font-bold hover:bg-surface-tint active:scale-95 duration-150 transition-colors w-full md:w-auto cursor-pointer"
        >
          Start Interview
        </button>
      </div>

      {/* Trust Strip Pills */}
      <div className="flex flex-wrap justify-center gap-2 mt-8 pt-8 border-t border-border-subtle w-full max-w-3xl">
        {['RAG', 'Vector DBs', 'Prompt Engineering', 'Agentic AI', 'MCP'].map(
          (tag) => (
            <span
              key={tag}
              className="text-label-caps uppercase bg-surface-container text-on-surface-variant px-3 py-1 rounded-full border border-border-subtle"
            >
              {tag}
            </span>
          )
        )}
      </div>
    </motion.section>
  );
}
