"""
In-memory session store. Each session holds the full interview state
for one candidate, keyed by sessionId.
"""

from __future__ import annotations

from typing import Any

# Global in-memory store  ─  dict[sessionId → session_data]
_sessions: dict[str, dict[str, Any]] = {}


def create_session(
    session_id: str,
    candidate: dict,
    focus_plan: list[dict],
) -> dict[str, Any]:
    """Create and return a new session."""
    session = {
        "candidate": candidate,
        "transcript": [],           # list of { role, content, focusReason?, moduleN?, verdict? }
        "questionsAsked": 0,
        "daysCovered": set(),        # set of curriculum day ints
        "modulesCovered": set(),     # set of module ints (1-8)
        "focusPlan": focus_plan,
        "currentFocusIndex": 0,
        "done": False,
    }
    _sessions[session_id] = session
    return session


def get_session(session_id: str) -> dict[str, Any] | None:
    return _sessions.get(session_id)


def update_session(session_id: str, updates: dict[str, Any]) -> None:
    if session_id in _sessions:
        _sessions[session_id].update(updates)


def add_transcript_entry(
    session_id: str,
    role: str,
    content: str,
    *,
    focus_reason: str | None = None,
    module_n: int | None = None,
    verdict: str | None = None,
) -> None:
    session = _sessions.get(session_id)
    if not session:
        return
    entry: dict[str, Any] = {"role": role, "content": content}
    if focus_reason:
        entry["focusReason"] = focus_reason
    if module_n is not None:
        entry["moduleN"] = module_n
    if verdict:
        entry["verdict"] = verdict
    session["transcript"].append(entry)


def clear_session(session_id: str) -> None:
    _sessions.pop(session_id, None)
