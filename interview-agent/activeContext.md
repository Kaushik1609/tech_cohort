# Active Context

## Current Prompt
Full build of ABTalks AI Interview Agent — hackathon submission.

## Tech Stack Decisions
- **Backend:** FastAPI, Pydantic, OpenAI SDK (Groq-compatible), python-dotenv
- **LLM:** Groq cloud, model: llama-3.3-70b-versatile
- **Frontend:** React + Vite, Tailwind CSS, React Router, Framer Motion
- **Session:** In-memory dict keyed by sessionId (no database, no auth)
- **Design:** Light theme from Stitch HTML — Hanken Grotesk + JetBrains Mono fonts, #2563eb primary, utilitarian card styling, Material Symbols Outlined icons

## Folder Structure
```
interview-agent/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── interview/ (engine, focus_plan, session, llm)
│   │   ├── data/ (technical-spec.md, curriculum.json, candidates.json)
│   │   └── models/ (schemas.py)
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── utils/
│   └── stitch-source/
├── progress.md
├── activeContext.md
└── prompts.md
```

## Features
- Single POST /api/interview endpoint (start, turn, end)
- Focus plan builder cross-referencing candidate missions × curriculum days
- Minimum 8 questions, 4+ curriculum days coverage
- Real-time coverage map (8 modules)
- Per-answer verdict tagging (strong/partial/gap)
- Structured feedback (summary, strengths, gaps, next steps)
- Mobile-first (390px) responsive design

## Future Scope
- Deployment to cloud (Render/Railway)
- Persistent session storage
- Streaming responses
