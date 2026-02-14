# Backend - Community Feedback App

## Setup
1. Install dependencies:
   - `npm install`
2. Create `.env` from `.env.example` and fill values:
   - `MONGO_URI`
   - `JWT_SECRET`
   - `PORT` (optional, default 4001)

## Run
- Dev: `npm run dev`
- Build: `npm run build`
- Start: `npm run start`

## Seed
Creates an admin user and sample posts.
- `npx ts-node-dev --transpile-only src/scripts/seed.ts`

Optional seed env vars:
- `SEED_ADMIN_EMAIL`
- `SEED_ADMIN_PASSWORD`
- `SEED_ADMIN_NAME`

## Notes
- API runs on `http://localhost:4001` by default.