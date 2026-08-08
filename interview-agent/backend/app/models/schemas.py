"""Pydantic request/response schemas matching the technical-spec.md contract exactly."""

from __future__ import annotations

from typing import Optional

from pydantic import BaseModel, Field


# ── Candidate sub-models ──────────────────────────────────────────────

class Member(BaseModel):
    id: str
    name: str
    jobRole: str
    yearsExperience: int
    education: str
    status: str


class Mission(BaseModel):
    day: int
    title: str
    passed: Optional[bool] = None
    attempts: Optional[int] = None
    skipped: Optional[bool] = None


class Signals(BaseModel):
    commitDays: int
    missionsCompleted: int
    missionsFirstTry: int


class CandidateData(BaseModel):
    member: Member
    missions: list[Mission]
    signals: Signals


# ── Request ───────────────────────────────────────────────────────────

class InterviewRequest(BaseModel):
    sessionId: str
    candidate: Optional[CandidateData] = None   # present only on start
    message: Optional[str] = None                # present only on turns


# ── Response ──────────────────────────────────────────────────────────

class FeedbackData(BaseModel):
    summary: str
    strengths: list[str]
    gaps: list[str]
    next: list[str]


class InterviewResponse(BaseModel):
    reply: str
    done: bool
    focusReason: Optional[str] = None
    moduleN: Optional[int] = None
    verdict: Optional[str] = None               # "strong" | "partial" | "gap"
    feedback: Optional[FeedbackData] = None     # present only on done=true
