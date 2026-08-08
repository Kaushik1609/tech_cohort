# ABTalks AI Interview Agent

An AI-powered technical interview platform built for the ABTalks hackathon. Conducts a personalized, multi-turn technical interview grounded in a candidate's real curriculum progress — not generic trivia — and produces a structured feedback report at the end.

Candidates can respond by typing or by voice (mic input with speech-to-text), and interview questions are read aloud automatically.

---

## Features

- **Personalized questioning** — cross-references each candidate's mission history against the curriculum to build a focus plan (skipped/failed missions get prioritized, repeated-attempt topics get probed deeper, first-try passes get faster/harder follow-ups)
- **Adaptive follow-ups** — every question is generated from the running transcript and the candidate's last answer, not a fixed script
- **Live verdicts** — each answer is tagged strong / partial / gap as part of the same generation step
- **Coverage tracking** — questions are mapped to curriculum modules (1–8) and visualized live during the interview
- **Structured feedback report** — summary, strengths, gaps, and next steps referencing what the candidate actually said
- **Voice support** — candidates can answer via mic (Groq Whisper transcription); AI questions are spoken aloud via the browser's built-in text-to-speech
- **Mobile-first UI** — designed at 390px, matching the Stitch-generated design system

---

## Tech Stack

**Backend**
- FastAPI + Pydantic
- Groq API (`llama-3.3-70b-versatile`) for interview logic and evaluation
- Groq Whisper (`whisper-large-v3`) for speech-to-text
- In-memory session store (no database, no auth)

**Frontend**
- React + Vite
- Tailwind CSS
- React Router
- Framer Motion (light animation only)
- Browser `MediaRecorder` (mic capture) and `SpeechSynthesis` (AI voice) APIs

---

## Project Structure

```
interview-agent/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── interview/       # focus plan, session store, engine, LLM + STT calls
│   │   ├── data/             # technical-spec.md, curriculum.json, candidates.json
│   │   └── models/           # Pydantic request/response schemas
│   ├── requirements.txt
│   ├── .env.example
│   └── Dockerfile
├── frontend/
│   ├── components/
│   ├── pages/                # Landing, Select, Interview, Feedback
│   ├── utils/                 # api.js, recorder.js, tts.js
│   └── Dockerfile
├── docker-compose.yml
├── progress.md
├── activeContext.md
└── prompts.md
```

---

## Getting Started

### Option 1 — Docker (recommended)

> Requires [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running (check for "Engine running" in the bottom-left of the Docker Desktop app before building).

```bash
docker compose up --build
```

- Frontend: [http://localhost:5173](http://localhost:5173)
- Backend: [http://localhost:8000](http://localhost:8000)

### Option 2 — Manual local setup

**Backend**
```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
pip install -r requirements.txt
cp .env.example .env         # then add your GROQ_API_KEY
uvicorn app.main:app --reload
```

**Frontend**
```bash
cd frontend
npm install
npm run dev
```

### Environment Variables

Create `backend/.env` from `backend/.env.example`:

```
GROQ_API_KEY=your-key-here
GROQ_MODEL=llama-3.3-70b-versatile
```

Get a free Groq API key at [console.groq.com/keys](https://console.groq.com/keys) — no credit card required.

> **Never commit `.env`.** It's already covered by `.gitignore`.

---

## API Contract

### `POST /api/interview`

**Start a session**
```json
// Request
{ "sessionId": "abc-123", "candidate": { "member": {...}, "missions": [...], "signals": {...} } }

// Response
{ "reply": "...", "done": false }
```

**Answer a turn**
```json
// Request
{ "sessionId": "abc-123", "message": "..." }

// Response
{
  "reply": "...",
  "done": false,
  "focusReason": "Day 29 · previously skipped",
  "moduleN": 7,
  "verdict": "strong" | "partial" | "gap"
}
```

**Completion**
```json
{
  "reply": "Interview completed.",
  "done": true,
  "feedback": {
    "summary": "...",
    "strengths": ["..."],
    "gaps": ["..."],
    "next": ["..."]
  }
}
```

### `POST /api/transcribe`

Stateless speech-to-text utility for voice input.

```
Request:  multipart/form-data, field "audio" (webm/wav blob)
Response: { "text": "transcribed answer" }
```

---

## Screens

| Route | Description |
|---|---|
| `/` | Landing page — hero, feature highlights, "Start Interview" CTA |
| `/select` | Candidate selection grid |
| `/interview` | Live chat interview with coverage map, voice input, and AI voice questions |
| `/feedback` | Replay timeline with verdicts, strengths, gaps, and next steps |

---

## Notes

- No database or authentication — session state is held in-memory on the backend and resets on server restart.
- Voice features degrade gracefully — if mic/TTS permissions are denied or unsupported, typed input remains fully functional.
- Built and tested primarily on Chrome for best `MediaRecorder` / `SpeechSynthesis` support.
