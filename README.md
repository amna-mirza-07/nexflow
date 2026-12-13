# NexFlow

**AI-Powered Startup Operations & Intelligence Platform**

NexFlow helps founders and startup teams run daily operations, track revenue and runway, coordinate projects and tasks, and surface proactive alerts and evidence-based AI intelligence across connected business workflows from one unified workspace.

## Technology Stack

- **Frontend**: React, TypeScript, Vite, Tailwind CSS, Recharts (deployed on Vercel)
- **Backend**: Python, Flask, REST APIs in a modular monolith architecture (deployed on Railway)
- **Database & Storage**: Supabase PostgreSQL & Supabase Storage
- **AI**: Groq API
- **Version Control**: Git & GitHub

## Repository Structure

```text
NexFlow/
├── frontend/             # React + TypeScript + Vite application
├── backend/              # Flask modular monolith REST API
├── supabase/
│   └── migrations/       # PostgreSQL schema migrations
├── docs/                 # Project memory, architecture, contracts, and status
├── screenshots/          # UI verification and documentation screenshots
├── AGENTS.md             # Permanent rules for AI coding agents
├── .env.example          # Root environment variable template (placeholders only)
└── .gitignore
```

## Quick Start

### 1. Environment Setup
Copy `.env.example` (and `backend/.env.example`) to local `.env` files when ready to configure credentials. Never commit `.env` files.

### 2. Backend (Flask)
```bash
cd backend
python -m venv .venv
# Windows PowerShell: .venv\Scripts\Activate.ps1
pip install -r requirements.txt
python run.py
```
Verify health check: `GET http://localhost:5000/api/health`

### 3. Frontend (Vite + React + TypeScript)
```bash
cd frontend
npm install
npm run dev
```

## Documentation

See the [`docs/`](./docs/) directory for full specifications:
- [`docs/PROJECT_OVERVIEW.md`](./docs/PROJECT_OVERVIEW.md)
- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md)
- [`docs/DATABASE_SCHEMA.md`](./docs/DATABASE_SCHEMA.md)
- [`docs/API_CONTRACTS.md`](./docs/API_CONTRACTS.md)
- [`docs/DESIGN_SYSTEM.md`](./docs/DESIGN_SYSTEM.md)
- [`docs/MODULE_STATUS.md`](./docs/MODULE_STATUS.md)
- [`docs/DEVELOPMENT_RULES.md`](./docs/DEVELOPMENT_RULES.md)
- [`docs/CURRENT_TASK.md`](./docs/CURRENT_TASK.md)

## License

No license has been selected yet. All rights reserved by the repository owner until a `LICENSE` file is added.
