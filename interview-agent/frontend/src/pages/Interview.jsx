import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import ChatHeader from '../components/ChatHeader';
import CoverageMap from '../components/CoverageMap';
import MessageBubble from '../components/MessageBubble';
import CandidateSwitcher from '../components/CandidateSwitcher';
import { postInterview, fetchCandidates, fetchTranscript } from '../utils/api';

export default function Interview({ sessionId, candidate, setFeedbackData, setTranscript }) {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [questionsAsked, setQuestionsAsked] = useState(0);
  const [modulesCovered, setModulesCovered] = useState(new Set());
  const [activeModule, setActiveModule] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const chatEndRef = useRef(null);
  const inputRef = useRef(null);

  // Load candidates for switcher
  useEffect(() => {
    fetchCandidates()
      .then((data) => setCandidates(data.candidates || []))
      .catch(() => { });
  }, []);

  // Redirect if no session
  useEffect(() => {
    if (!sessionId || !candidate) {
      navigate('/select');
      return;
    }
    // Load initial transcript (the start response)
    loadTranscript();
  }, [sessionId]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadTranscript = async () => {
    try {
      const data = await fetchTranscript(sessionId);
      if (data.transcript && data.transcript.length > 0) {
        setMessages(data.transcript);
        // Count questions and coverage
        let qCount = 0;
        const mods = new Set();
        let lastMod = null;
        for (const entry of data.transcript) {
          if (entry.role === 'assistant') {
            qCount++;
            if (entry.moduleN) {
              mods.add(entry.moduleN);
              lastMod = entry.moduleN;
            }
          }
        }
        setQuestionsAsked(qCount);
        setModulesCovered(mods);
        setActiveModule(lastMod);
      }
    } catch {
      // Session might not have transcript yet
    }
  };

  const handleSend = async () => {
    const text = input.trim();
    if (!text || loading) return;

    setInput('');
    setLoading(true);

    // Add candidate message immediately
    const candidateMsg = { role: 'user', content: text };
    setMessages((prev) => [...prev, candidateMsg]);

    try {
      const res = await postInterview({ sessionId, message: text });

      // Build the assistant message with metadata
      const assistantMsg = {
        role: 'assistant',
        content: res.reply,
        focusReason: res.focusReason,
        moduleN: res.moduleN,
        verdict: res.verdict,
        isNew: true,
      };

      setMessages((prev) => [...prev, assistantMsg]);

      // Update coverage
      if (res.moduleN) {
        setModulesCovered((prev) => new Set([...prev, res.moduleN]));
        setActiveModule(res.moduleN);
      }
      if (res.verdict) {
        setQuestionsAsked((prev) => prev + 1);
      }

      // Check if interview is done
      if (res.done) {
        setFeedbackData(res.feedback);
        // Store transcript for replay
        setTranscript([...messages, candidateMsg, assistantMsg]);
        // Navigate to feedback after a short delay
        setTimeout(() => navigate('/feedback'), 1500);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: `Error: ${err.message}. Please try again.` },
      ]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSwitchCandidate = async (newCandidate) => {
    // Start a new session with the selected candidate
    const newSessionId = `session-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    try {
      await postInterview({ sessionId: newSessionId, candidate: newCandidate });
      // Reset state (parent will handle via page reload)
      window.location.href = `/interview?switch=${newSessionId}`;
    } catch {
      // Ignore
    }
  };

  return (
    <div className="bg-surface-container-lowest text-on-surface min-h-screen flex flex-col">
      {/* Header */}
      <ChatHeader candidate={candidate} questionsAsked={questionsAsked}>
        <CandidateSwitcher
          candidates={candidates}
          currentId={candidate?.member?.id}
          onSwitch={handleSwitchCandidate}
        />
      </ChatHeader>

      {/* Coverage Map */}
      <CoverageMap modulesCovered={modulesCovered} activeModule={activeModule} />

      {/* Chat thread */}
      <div className="flex-1 overflow-y-auto px-4 py-4 max-w-4xl mx-auto w-full">
        {messages.map((msg, i) => (
          <MessageBubble
            key={i}
            role={msg.role}
            content={msg.content}
            focusReason={msg.focusReason}
            verdict={msg.verdict}
            isNew={msg.isNew}
          />
        ))}

        {/* Typing indicator */}
        {loading && (
          <div className="flex justify-start mb-3">
            <div className="bg-surface-container px-4 py-3 rounded-xl rounded-tl-sm flex gap-1">
              <span className="typing-dot w-2 h-2 bg-on-surface-variant rounded-full" />
              <span className="typing-dot w-2 h-2 bg-on-surface-variant rounded-full" />
              <span className="typing-dot w-2 h-2 bg-on-surface-variant rounded-full" />
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Input bar — pinned to bottom */}
      <div className="sticky bottom-0 bg-surface-container-lowest border-t border-border-subtle">
        <div className="max-w-4xl mx-auto px-4 py-3 flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your answer..."
            disabled={loading}
            className="flex-1 bg-surface-container border border-border-subtle rounded-xl px-4 py-3 text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary-container transition-colors disabled:opacity-50"
          />
          <button
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className="bg-primary-container text-on-primary px-4 py-3 rounded-xl font-bold hover:bg-surface-tint active:scale-95 duration-150 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <span className="material-symbols-outlined">send</span>
          </button>
        </div>
      </div>
    </div>
  );
}
