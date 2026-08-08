"""
Interview engine — orchestrates the multi-turn interview flow.

Start → generate opening question from focus plan
Turn  → evaluate previous answer + generate next question (single LLM call)
End   → generate structured feedback from full transcript
"""

from __future__ import annotations

from app.interview.focus_plan import build_focus_plan
from app.interview.llm import call_llm, call_llm_json
from app.interview.session import (
    add_transcript_entry,
    create_session,
    get_session,
    update_session,
)

MIN_QUESTIONS = 8
MIN_DAYS_COVERED = 4


# ── System prompt fragments ──────────────────────────────────────────

INTERVIEWER_SYSTEM = """You are an expert AI technical interviewer for a 31-day AI/ML engineering cohort.

RULES:
- Ask ONE question at a time. Be direct and specific.
- Ground every question in the candidate's actual curriculum — reference specific tools, objectives, and day topics provided.
- If the candidate gives a shallow answer, probe deeper with a follow-up on the SAME topic.
- If the candidate gives a strong answer, acknowledge briefly and move to the next topic.
- Never invent technologies or topics outside the curriculum.
- Keep a professional, utilitarian tone. No fluff or encouragement padding.
- Address the candidate by their first name occasionally."""


def _build_candidate_context(candidate: dict) -> str:
    """Build a text summary of the candidate for the system prompt."""
    member = candidate["member"]
    signals = candidate["signals"]
    return (
        f"Candidate: {member['name']}\n"
        f"Role: {member['jobRole']}\n"
        f"Experience: {member['yearsExperience']} years\n"
        f"Education: {member['education']}\n"
        f"Commitment: {signals['commitDays']}/31 days, "
        f"{signals['missionsCompleted']}/31 missions completed, "
        f"{signals['missionsFirstTry']} first-try passes"
    )


def _build_focus_context(focus_item: dict) -> str:
    """Build context for the current focus area."""
    objectives = "\n".join(f"  - {o}" for o in focus_item.get("objectives", []))
    tools = ", ".join(focus_item.get("tools", []))
    return (
        f"Topic: {focus_item['title']} (Day {focus_item['day']}, Module {focus_item['moduleN']})\n"
        f"Focus reason: {focus_item['reason']}\n"
        f"Tools covered: {tools}\n"
        f"Learning objectives:\n{objectives}"
    )


def _build_transcript_text(transcript: list[dict]) -> str:
    """Format transcript for LLM context."""
    lines = []
    for entry in transcript:
        role = "Interviewer" if entry["role"] == "assistant" else "Candidate"
        lines.append(f"{role}: {entry['content']}")
    return "\n".join(lines)


# ── Start interview ──────────────────────────────────────────────────

def start_interview(session_id: str, candidate: dict) -> dict:
    """Initialize session and generate the opening question."""
    focus_plan = build_focus_plan(candidate)
    session = create_session(session_id, candidate, focus_plan)

    # Pick the highest-priority focus item for the first question
    if not focus_plan:
        return {"reply": "No curriculum data available for this candidate.", "done": True}

    focus_item = focus_plan[0]
    candidate_ctx = _build_candidate_context(candidate)
    focus_ctx = _build_focus_context(focus_item)

    messages = [
        {"role": "system", "content": INTERVIEWER_SYSTEM},
        {
            "role": "user",
            "content": (
                f"You are starting a technical interview. Here is the candidate's profile:\n\n"
                f"{candidate_ctx}\n\n"
                f"Begin with a question about this curriculum topic:\n\n"
                f"{focus_ctx}\n\n"
                f"Ask ONE specific, technical question grounded in the objectives and tools listed above. "
                f"Start with a brief, professional greeting (1 sentence) then ask the question."
            ),
        },
    ]

    reply = call_llm(messages, temperature=0.7)

    # Record in session
    add_transcript_entry(
        session_id, "assistant", reply,
        focus_reason=focus_item["reason"],
        module_n=focus_item["moduleN"],
    )
    session["questionsAsked"] = 1
    session["daysCovered"].add(focus_item["day"])
    session["modulesCovered"].add(focus_item["moduleN"])
    session["currentFocusIndex"] = 1
    update_session(session_id, session)

    return {"reply": reply, "done": False}


# ── Process a turn ───────────────────────────────────────────────────

def process_turn(session_id: str, message: str) -> dict:
    """Evaluate the candidate's answer and generate the next question or end."""
    session = get_session(session_id)
    if not session:
        return {"reply": "Session not found. Please start a new interview.", "done": True}

    if session.get("done"):
        return {"reply": "This interview has already been completed.", "done": True}

    # Record candidate's answer
    add_transcript_entry(session_id, "user", message)

    questions_asked = session["questionsAsked"]
    days_covered = session["daysCovered"]
    modules_covered = session["modulesCovered"]
    focus_plan = session["focusPlan"]
    focus_index = session.get("currentFocusIndex", 0)
    transcript = session["transcript"]

    # Check if we should end
    should_end = (
        questions_asked >= MIN_QUESTIONS
        and len(days_covered) >= MIN_DAYS_COVERED
    )

    if should_end:
        return _end_interview(session_id, session, message)

    # Pick next focus item (cycle through plan, wrapping if needed)
    if focus_index < len(focus_plan):
        next_focus = focus_plan[focus_index]
    else:
        next_focus = focus_plan[focus_index % len(focus_plan)]

    candidate_ctx = _build_candidate_context(session["candidate"])
    focus_ctx = _build_focus_context(next_focus)
    transcript_text = _build_transcript_text(transcript)

    # Single LLM call: evaluate previous answer + generate next question
    eval_prompt = (
        f"You are conducting a technical interview.\n\n"
        f"Candidate profile:\n{candidate_ctx}\n\n"
        f"Interview transcript so far:\n{transcript_text}\n\n"
        f"The candidate just answered: \"{message}\"\n\n"
        f"TASK (respond as JSON):\n"
        f"1. Evaluate their LAST answer as one of: \"strong\", \"partial\", or \"gap\"\n"
        f"   - strong: demonstrates clear understanding with specific details\n"
        f"   - partial: shows some understanding but lacks depth or specifics\n"
        f"   - gap: incorrect, vague, or shows fundamental misunderstanding\n"
        f"2. Generate the NEXT interview question about this topic:\n\n"
        f"{focus_ctx}\n\n"
        f"If the previous answer was \"gap\" or \"partial\", you MAY probe deeper on the same topic instead.\n\n"
        f"Return JSON:\n"
        f'{{"verdict": "strong|partial|gap", "nextQuestion": "your question here"}}'
    )

    messages = [
        {"role": "system", "content": INTERVIEWER_SYSTEM},
        {"role": "user", "content": eval_prompt},
    ]

    result = call_llm_json(messages, temperature=0.5)

    verdict = result.get("verdict", "partial")
    next_question = result.get("nextQuestion", "Can you elaborate on that?")

    # If verdict is gap/partial and we haven't probed too deep, stay on same focus
    if verdict in ("gap", "partial") and focus_index > 0:
        # Re-use same focus item (probe deeper)
        pass
    else:
        focus_index += 1

    # Record the new question
    add_transcript_entry(
        session_id, "assistant", next_question,
        focus_reason=next_focus["reason"],
        module_n=next_focus["moduleN"],
    )

    session["questionsAsked"] = questions_asked + 1
    session["daysCovered"].add(next_focus["day"])
    session["modulesCovered"].add(next_focus["moduleN"])
    session["currentFocusIndex"] = focus_index
    update_session(session_id, session)

    return {
        "reply": next_question,
        "done": False,
        "focusReason": next_focus["reason"],
        "moduleN": next_focus["moduleN"],
        "verdict": verdict,
    }


# ── End interview ────────────────────────────────────────────────────

def _end_interview(session_id: str, session: dict, last_answer: str) -> dict:
    """Generate structured feedback and close the session."""
    candidate_ctx = _build_candidate_context(session["candidate"])
    transcript_text = _build_transcript_text(session["transcript"])

    feedback_prompt = (
        f"You conducted a technical interview. Here is the complete record:\n\n"
        f"Candidate profile:\n{candidate_ctx}\n\n"
        f"Full transcript:\n{transcript_text}\n\n"
        f"Candidate's final answer: \"{last_answer}\"\n\n"
        f"Generate a structured feedback report as JSON. Reference specifics from what the candidate "
        f"actually said — quote their words or cite specific topics they discussed.\n\n"
        f"Return JSON:\n"
        f'{{\n'
        f'  "verdict": "strong|partial|gap",\n'
        f'  "summary": "2-3 sentence overall assessment",\n'
        f'  "strengths": ["specific strength 1", "specific strength 2", ...],\n'
        f'  "gaps": ["specific gap 1", "specific gap 2", ...],\n'
        f'  "next": ["actionable next step 1", "actionable next step 2", ...]\n'
        f'}}'
    )

    messages = [
        {"role": "system", "content": INTERVIEWER_SYSTEM},
        {"role": "user", "content": feedback_prompt},
    ]

    result = call_llm_json(messages, temperature=0.4)

    verdict = result.get("verdict", "partial")

    # Mark session done
    session["done"] = True
    update_session(session_id, session)

    # Record final answer
    add_transcript_entry(session_id, "user", last_answer)

    return {
        "reply": "Interview completed.",
        "done": True,
        "verdict": verdict,
        "feedback": {
            "summary": result.get("summary", "Interview completed."),
            "strengths": result.get("strengths", []),
            "gaps": result.get("gaps", []),
            "next": result.get("next", []),
        },
    }
