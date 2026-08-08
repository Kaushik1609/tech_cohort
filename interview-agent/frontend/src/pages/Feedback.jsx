import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import ReplayTimeline from '../components/ReplayTimeline';
import FeedbackReport from '../components/FeedbackReport';

export default function Feedback({ candidate, feedbackData, transcript, setCandidate, setSessionId }) {
  const navigate = useNavigate();

  // Redirect if no feedback data
  if (!feedbackData) {
    return (
      <div className="bg-surface-container-lowest text-on-surface min-h-screen flex items-center justify-center">
        <div className="text-center flex flex-col gap-4">
          <p className="text-body-lg text-on-surface-variant">No feedback data available.</p>
          <button
            onClick={() => navigate('/select')}
            className="bg-primary-container text-on-primary px-6 py-3 rounded-xl font-bold hover:bg-surface-tint transition-colors cursor-pointer"
          >
            Start an Interview
          </button>
        </div>
      </div>
    );
  }

  const handleTryAnother = () => {
    setCandidate(null);
    setSessionId('');
    navigate('/select');
  };

  return (
    <div className="bg-surface-container-lowest text-on-surface min-h-screen">
      {/* TopAppBar */}
      <header className="fixed top-0 w-full z-50 flex items-center justify-between px-4 h-14 bg-surface border-b border-border-subtle">
        <div className="flex items-center gap-2">
          <button onClick={() => navigate('/')} className="flex items-center gap-2 cursor-pointer">
            <span className="material-symbols-outlined text-primary">terminal</span>
            <span className="text-label-caps tracking-widest text-on-surface">TECH_COHORT</span>
          </button>
        </div>
        <button
          onClick={handleTryAnother}
          className="bg-primary-container text-on-primary text-body-md px-4 py-2 rounded-lg font-bold hover:bg-surface-tint active:scale-95 duration-150 transition-colors cursor-pointer"
        >
          Try Another
        </button>
      </header>

      <main className="w-full max-w-4xl mx-auto px-4 py-6 min-h-screen flex flex-col gap-8 pt-20">
        {/* Page header */}
        <motion.div
          className="flex flex-col gap-2"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <h1 className="text-headline-lg-mobile md:text-headline-lg text-on-surface">
            Interview Complete
          </h1>
          {candidate && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary flex items-center justify-center text-label-caps">
                {candidate.member.name.charAt(0)}
              </div>
              <div>
                <p className="text-body-md font-bold text-on-surface">{candidate.member.name}</p>
                <p className="text-label-code text-on-surface-variant">{candidate.member.jobRole}</p>
              </div>
            </div>
          )}
        </motion.div>

        {/* Feedback Report */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.4 }}
        >
          <FeedbackReport feedback={feedbackData} />
        </motion.div>

        {/* Replay Timeline */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.4 }}
        >
          <ReplayTimeline transcript={transcript} />
        </motion.div>

        {/* Bottom CTA */}
        <div className="flex justify-center pb-12">
          <button
            onClick={handleTryAnother}
            className="bg-surface-container text-on-surface text-body-lg px-8 py-3 rounded-xl font-bold border border-border-subtle hover:border-primary-container active:scale-95 duration-150 transition-colors cursor-pointer"
          >
            Try another candidate
          </button>
        </div>
      </main>
    </div>
  );
}
