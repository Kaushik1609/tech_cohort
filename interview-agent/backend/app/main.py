"""
FastAPI application — single endpoint POST /api/interview.
"""

from __future__ import annotations

import json
import os

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.interview.engine import process_turn, start_interview
from app.interview.session import get_session
from app.models.schemas import InterviewRequest, InterviewResponse

app = FastAPI(
    title="ABTalks AI Interview Agent",
    version="1.0.0",
    description="AI-powered technical interview agent grounded in real curriculum data.",
)

# CORS — allow all origins for hackathon dev
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Serve candidates.json for frontend ───────────────────────────────

_DATA_DIR = os.path.join(os.path.dirname(__file__), "data")


@app.get("/api/candidates")
def get_candidates():
    """Return all candidates for the frontend selector."""
    with open(os.path.join(_DATA_DIR, "candidates.json"), encoding="utf-8") as f:
        data = json.load(f)
    return data


@app.get("/api/curriculum")
def get_curriculum():
    """Return curriculum modules for coverage map."""
    with open(os.path.join(_DATA_DIR, "curriculum.json"), encoding="utf-8") as f:
        data = json.load(f)
    return {"modules": data["modules"]}


# ── Main interview endpoint ──────────────────────────────────────────

@app.post("/api/interview")
def interview(req: InterviewRequest):
    """
    Single interview endpoint handling start, turn, and end.

    - Start: sessionId + candidate (no message)
    - Turn:  sessionId + message (no candidate)
    """
    # Start a new interview
    if req.candidate is not None:
        candidate_dict = req.candidate.model_dump()
        result = start_interview(req.sessionId, candidate_dict)
        return JSONResponse(content=result)

    # Continue an existing interview
    if req.message is not None:
        result = process_turn(req.sessionId, req.message)
        return JSONResponse(content=result)

    raise HTTPException(
        status_code=400,
        detail="Request must include either 'candidate' (to start) or 'message' (to continue).",
    )


# ── Session transcript endpoint (for frontend replay) ────────────────

@app.get("/api/session/{session_id}/transcript")
def get_transcript(session_id: str):
    """Return the full transcript for a session (used by feedback/replay)."""
    session = get_session(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    return {"transcript": session["transcript"]}
