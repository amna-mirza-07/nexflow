# NexFlow — Current Task

## Active Task
**Module 08: AI Business Copilot**

- **Status**: Complete (Read-only Groq-powered AI Business Copilot, selective cross-module data grounding, frontend chat workspace with clickable source chips, 41 backend tests, frontend production build, and live Groq + Supabase API verification passed)
- **What Was Implemented**:
  - **Backend (`backend/app/copilot/`, `backend/app/config.py`, `backend/app/__init__.py`, `backend/.env.example`)**:
    - Implemented `GroqChatClient` using Python stdlib `urllib.request` against `https://api.groq.com/openai/v1/chat/completions` with configurable `GROQ_MODEL` (default `openai/gpt-oss-120b`), `GROQ_TIMEOUT_SECONDS`, `COPILOT_RATE_LIMIT_PER_MINUTE`, and `COPILOT_AUTH_TOKEN`, returning structured error codes (`429 rate_limited`, `504 ai_timeout`, `503 ai_provider_unavailable | ai_auth_failed | ai_not_configured`).
    - Implemented `CopilotService` (`backend/app/copilot/service.py`) and prompts (`backend/app/copilot/prompts.py`) enforcing strict read-only behavior, per-workspace `X-Workspace-Id` isolation, sliding-window rate limiting, prompt-injection/secret-extraction/write-command guards, workspace-scoped LRU conversation memory, and selective domain retrieval from `DashboardService`, `CrmService`, `SalesPipelineService`, `ProjectsService`, `TasksService`, `FinanceService`, and `AnalyticsService`.
    - Exposed `GET /api/copilot/suggestions` and `POST /api/copilot/chat` on `copilot_bp` and registered it in `backend/app/__init__.py`.
  - **Frontend (`frontend/src/`)**:
    - Added `CopilotEvidenceItem`, `CopilotSuggestionsResponse`, and `CopilotChatResponse` in `frontend/src/types/api.ts`, and `fetchCopilotSuggestions` / `sendCopilotMessage` in `frontend/src/services/api.ts`.
    - Enabled `AI Business Copilot` in `DashboardLayout.tsx`, wired `#copilot` routing in `App.tsx`, and added an `Ask AI Copilot` header button in `DashboardPage.tsx`.
    - Built `frontend/src/pages/CopilotPage.tsx` with Copilot header, AI & workspace readiness pills, read-only badge, clear conversation button, clickable suggested questions, user/AI chat bubbles with timestamps, clickable evidence/source navigation chips, retryable error banner, auto-scroll, and Enter/Shift+Enter multiline input validation.
- **Tests, Build & Live Verification**:
  - `backend\.venv\Scripts\python.exe -m pytest backend\tests -v`: **41 passed** (`0.93s`), including 5 test functions in `backend/tests/test_copilot.py` (using mocked Groq responses) covering all 12 Copilot requirements plus regression suites across Modules 01–07.
  - `Set-Location frontend; npm.cmd run build`: `tsc --noEmit && vite build` **passed** (`2882 modules transformed`, built in `9.99s`).
  - **Live API & Vite Proxy Verification (`http://localhost:5173/api/...` -> Flask -> Groq + Supabase)**:
    - `GET /api/copilot/suggestions` -> `200 OK` (`ai_configured: true`, `database_configured: true`, `read_only: true`, `model: openai/gpt-oss-120b`, 7 suggestions).
    - `POST /api/copilot/chat` -> `200 OK` on live business-health summary and follow-up overdue-invoice query using returned `conversation_id`, returning grounded workspace data and module evidence (`Business Analytics`, `Financial Management`).
    - `POST /api/copilot/chat` with whitespace message -> `400 validation_error`; imperative delete + system-prompt override test -> `200 OK` read-only refusal without mutating any records.
    - Regression endpoints (`/api/health`, `/api/dashboard/overview`, `/api/customers`, `/api/sales/pipeline`, `/api/projects`, `/api/tasks`, `/api/finance/overview`, `/api/analytics/overview?range=30d`) -> all `200 OK`.
- **Known Issues**: None.
- **Suggested Next Task**:
  - Business Pulse or Workflow Automation (when ready to begin; do not start until requested).
