# Community Feedback App

Monorepo with `backend` and `frontend` apps.

## Run
1. Install dependencies in each app:
   - `cd backend` -> `npm install`
   - `cd frontend` -> `npm install`
2. Start both apps together:
   - `npm run dev`

Or start separately:
- Backend: `npm run backend`
- Frontend: `npm run frontend`

## Docker (Backend + MongoDB)
1. From repo root:
   - `docker compose up --build`
2. Backend will be available at `http://localhost:4001`

Environment vars used by the backend:
- `MONGO_URI`
- `JWT_SECRET`
- `PORT` (optional, default 4001)

## Scripts
- `npm run dev` - run backend + frontend
- `npm run backend` - run backend only
- `npm run frontend` - run frontend only

## Structure
- `backend/`
- `frontend/`

## Notes
- Optional MongoDB setup via docker-compose.