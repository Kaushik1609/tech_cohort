import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useState } from 'react';
import Landing from './pages/Landing';
import Select from './pages/Select';
import Interview from './pages/Interview';
import Feedback from './pages/Feedback';
import './index.css';

function App() {
  // Shared state across pages (in-memory only, no localStorage)
  const [sessionId, setSessionId] = useState('');
  const [candidate, setCandidate] = useState(null);
  const [feedbackData, setFeedbackData] = useState(null);
  const [transcript, setTranscript] = useState([]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route
          path="/select"
          element={
            <Select
              setSessionId={setSessionId}
              setCandidate={setCandidate}
            />
          }
        />
        <Route
          path="/interview"
          element={
            <Interview
              sessionId={sessionId}
              candidate={candidate}
              setFeedbackData={setFeedbackData}
              setTranscript={setTranscript}
            />
          }
        />
        <Route
          path="/feedback"
          element={
            <Feedback
              candidate={candidate}
              feedbackData={feedbackData}
              transcript={transcript}
              setCandidate={setCandidate}
              setSessionId={setSessionId}
            />
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
