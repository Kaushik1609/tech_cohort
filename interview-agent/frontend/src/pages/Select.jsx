import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import CandidateSelect from '../components/CandidateSelect';
import { fetchCandidates, postInterview } from '../utils/api';

export default function Select({ setSessionId, setCandidate }) {
  const navigate = useNavigate();
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchCandidates()
      .then((data) => setCandidates(data.candidates || []))
      .catch((err) => setError(err.message));
  }, []);

  const handleSelect = async (candidate) => {
    setLoading(true);
    setError(null);

    const sessionId = `session-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    try {
      setSessionId(sessionId);
      setCandidate(candidate);

      // Start the interview
      await postInterview({ sessionId, candidate });

      navigate('/interview');
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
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
      </header>

      <main className="w-full max-w-4xl mx-auto px-4 py-6 min-h-screen flex flex-col gap-6 pt-20">
        {/* Header */}
        <div className="flex flex-col gap-2">
          <h1 className="text-headline-lg-mobile md:text-headline-lg text-on-surface">
            Select a Candidate
          </h1>
          <p className="text-body-lg text-on-surface-variant">
            Choose a candidate to begin their personalized technical interview.
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-status-error/10 text-status-error text-body-md px-4 py-3 rounded-xl border border-status-error/20">
            {error}
          </div>
        )}

        {/* Loading state */}
        {candidates.length === 0 && !error && (
          <div className="flex items-center justify-center py-12">
            <span className="text-label-caps text-on-surface-variant">Loading candidates...</span>
          </div>
        )}

        {/* Candidate grid */}
        <CandidateSelect
          candidates={candidates}
          onSelect={handleSelect}
          loading={loading}
        />
      </main>
    </div>
  );
}
