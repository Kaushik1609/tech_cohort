/**
 * Single fetch wrapper for POST /api/interview and helper endpoints.
 */

const API_BASE = '/api';

export async function postInterview({ sessionId, candidate, message }) {
  const body = { sessionId };
  if (candidate) body.candidate = candidate;
  if (message) body.message = message;

  const res = await fetch(`${API_BASE}/interview`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Request failed' }));
    throw new Error(err.detail || 'Request failed');
  }

  return res.json();
}

export async function fetchCandidates() {
  const res = await fetch(`${API_BASE}/candidates`);
  if (!res.ok) throw new Error('Failed to fetch candidates');
  return res.json();
}

export async function fetchTranscript(sessionId) {
  const res = await fetch(`${API_BASE}/session/${sessionId}/transcript`);
  if (!res.ok) throw new Error('Failed to fetch transcript');
  return res.json();
}

export async function fetchCurriculum() {
  const res = await fetch(`${API_BASE}/curriculum`);
  if (!res.ok) throw new Error('Failed to fetch curriculum');
  return res.json();
}
