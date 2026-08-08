# ABTalks AI Interview Agent — Full Build

Build a complete AI Interview Agent: FastAPI backend (single `POST /api/interview` endpoint) + React/Vite/Tailwind frontend (4 screens) for the ABTalks hackathon, grounded in real curriculum and candidate data.

## User Review Required

> [!IMPORTANT]
> **Groq API Key**: The backend uses Groq for LLM calls. You'll need to provide a `GROQ_API_KEY` in `.env`. Do you already have one, or should we use a fallback model?

> [!IMPORTANT]
> **Stitch HTML files**: Only one Stitch HTML file was found — [code.html](file:///c:/Users/kaushik s ratnaparkh/Documents/AB_talks/code.html) (Landing page). The other screens (Candidate Select, Interview, Feedback) will be designed to match the same visual language: **light theme, Hanken Grotesk + JetBrains Mono fonts, `#2563eb` primary accent, utilitarian card styling, Material Symbols icons**. Is that correct, or do you have additional HTML files to provide?

> [!WARNING]
> **No dark theme in Stitch source**: The provided HTML uses a light theme (white background `#faf8ff`, dark text `#191b23`). The prompt says "dark theme" but the Stitch HTML is clearly light-themed. **I will follow the Stitch HTML (light theme)** as instructed — "Treat the HTML as the design spec."

## Open Questions

1. **Groq model**: Should I use `llama-3.3-70b-versatile` (best quality) or `llama-3.1-8b-instant` (fastest, most free-tier headroom)?
2. **Missing Stitch screens**: Should I proceed with designing Select/Interview/Feedback pages matching the Landing page's design system, or do you want to provide additional HTML files first?

---

## Proposed Changes

### Phase 1: Project Scaffolding & Data Files

#### [NEW] interview-agent/ directory structure
- Initialize Vite + React + Tailwind project in `interview-agent/frontend/`
- Create FastAPI project in `interview-agent/backend/`
- Copy data files to `interview-agent/backend/app/data/`
- Copy Stitch HTML to `interview-agent/frontend/stitch-source/`
- Create `progress.md`, `activeContext.md`, `prompts.md` at root

---

### Phase 2: Backend — FastAPI + Interview Engine

#### [NEW] backend/app/main.py
- FastAPI app with CORS middleware (allow all origins for dev)
- Single route: `POST /api/interview`
- Import from `interview/` module

#### [NEW] backend/app/models/schemas.py
- Pydantic models matching the exact contract:
  - `InterviewRequest` (sessionId, candidate?, message?)
  - `CandidateData` (member, missions, signals)
  - `FeedbackData` (summary, strengths, gaps, next)
  - `InterviewResponse` (reply, done, focusReason?, moduleN?, verdict?, feedback?)

#### [NEW] backend/app/interview/focus_plan.py
- `build_focus_plan(candidate, curriculum)`: Cross-reference `missions` against `curriculum.days` by day number
  - `skipped: true` or `passed: false` → **priority** focus items
  - `attempts >= 3` on passed → **probe deeper**
  - `attempts == 1` → **move faster** / harder follow-up
- Returns ordered list of `{ day, title, priority, reason, moduleN, objectives, tools }`

#### [NEW] backend/app/interview/session.py
- In-memory `sessions: dict` → `{ candidate, transcript, questionsAsked, daysCovered, focusPlan, currentQuestionIndex }`
- `create_session()`, `get_session()`, `update_session()`

#### [NEW] backend/app/interview/engine.py
- Core interview orchestration:
  1. **Start**: Build focus plan → generate opening question from highest-priority focus area → store in session
  2. **Turn**: Evaluate previous answer (strong/partial/gap) + generate next question from focus plan, pulling real objectives/tools from curriculum.json — all in one LLM call
  3. **End check**: After min 8 questions spanning ≥4 different curriculum days → generate feedback
- Each question tagged with `focusReason` (e.g., "Day 29 · previously skipped") and `moduleN`

#### [NEW] backend/app/interview/llm.py
- Single swappable function: `call_llm(messages, system_prompt) → str`
- Uses Groq via OpenAI-compatible SDK
- JSON-mode structured output for verdict + next question in one call

#### [NEW] backend/requirements.txt
```
fastapi==0.115.12
uvicorn==0.34.3
pydantic==2.11.7
openai==1.86.0
python-dotenv==1.1.0
```

#### [NEW] backend/.env.example
```
GROQ_API_KEY=your-key-here
GROQ_MODEL=llama-3.3-70b-versatile
```

---

### Phase 3: Frontend — React + Vite + Tailwind

#### [NEW] frontend/ (Vite scaffold)
- `npx create-vite@latest ./ --template react`
- Install: `tailwindcss @tailwindcss/vite react-router-dom framer-motion`
- Configure Tailwind with exact Stitch design tokens (colors, fonts, spacing, borderRadius)

#### [NEW] frontend/src/utils/api.js
- Single `postInterview({ sessionId, candidate?, message? })` function
- Fetches from `POST /api/interview` (base URL from env or relative)

#### [NEW] frontend/src/pages/Landing.jsx
- Faithful conversion of [code.html](file:///c:/Users/kaushik s ratnaparkh/Documents/AB_talks/code.html)
- Components: `Hero`, `FeatureCards`, header with "Start Interview" → navigates to `/select`
- Framer Motion: hero fade-in on mount

#### [NEW] frontend/src/pages/Select.jsx
- Candidate cards grid populated from `candidates.json` (served statically or fetched)
- Each card shows: name, jobRole, education, yearsExperience, completion indicator from `signals.missionsCompleted/31`
- Click card → POST start request → navigate to `/interview`

#### [NEW] frontend/src/pages/Interview.jsx
- **ChatHeader**: candidate name + CandidateSwitcher dropdown + question counter
- **CoverageMap**: 8-segment horizontal strip (modules 1-8), states: upcoming/active/completed driven by `moduleN`
- **Chat thread**: interviewer messages (left), candidate messages (right), matching Stitch bubble styling
- **FocusTag**: chip under each interviewer message showing `focusReason`
- **Typing indicator**: animated dots while awaiting response
- **Input bar**: pinned bottom, wired to POST turns
- On `done: true` → navigate to `/feedback` with feedback payload in state

#### [NEW] frontend/src/pages/Feedback.jsx
- **ReplayTimeline**: collapsed rows per question with verdict badge (Strong ✓ / Partial ~ / Gap ✗) and curriculum day, expandable to show Q&A
- **Strengths / Gaps**: tag lists from feedback payload
- **Next Steps**: checklist items from feedback payload
- "Try another candidate" button → back to `/select`

#### [NEW] frontend/src/components/ (all components)
- `Hero.jsx`, `FeatureCards.jsx`, `CandidateSelect.jsx`
- `ChatHeader.jsx`, `CoverageMap.jsx`, `MessageBubble.jsx`, `FocusTag.jsx`
- `FeedbackReport.jsx`, `ReplayTimeline.jsx`, `CandidateSwitcher.jsx`

---

### Phase 4: Tracking Files

#### [NEW] progress.md
- Completed / In Progress / Pending / Next Steps sections

#### [NEW] activeContext.md
- Current prompt, tech stack decisions, folder structure, features, future scope

#### [NEW] prompts.md
- Log of every prompt with one-line summary

---

## Verification Plan

### Automated Tests
- `curl` commands to test the full `POST /api/interview` contract:
  1. Start session with a candidate → verify `{ reply, done: false }`
  2. Send multiple turns → verify `reply`, `done`, `focusReason`, `moduleN`, `verdict` fields
  3. Complete interview → verify `done: true` and `feedback` object shape

### Manual Verification
- Run frontend with `npm run dev`, navigate all 4 screens
- Verify Stitch design fidelity on Landing page
- Test full interview flow: select candidate → chat → receive feedback
- Verify mobile layout at 390px viewport
