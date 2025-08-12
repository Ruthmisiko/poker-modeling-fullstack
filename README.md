
@"
# Poker Modeling – Fullstack

A simplified 6-max Texas Hold’em app. Users play a hand via action buttons; on completion the hand is saved to PostgreSQL and shown in the Hand History.

- Frontend: Next.js (React + TypeScript + Tailwind, shadcn/ui)
- Backend: FastAPI (Python 3.11), Poetry, PostgreSQL
- Runtime: Docker Compose

## Quick start (Docker)

```bash
docker compose up -d --build
# Frontend UI
start http://localhost:3000
# Backend health
start http://localhost:8000/health
# Hands JSON
start http://localhost:8000/hands
