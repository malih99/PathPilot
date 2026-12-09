# PathPilot
Personal learning-path tracker (React + Vite + MUI + Supabase).

## Setup
1. Create a project at https://supabase.com (free tier pauses after 7 idle days; ping it or use it weekly).
2. SQL Editor → paste `pathpilot/supabase/migrations/0001_init.sql` → Run.
3. Authentication → URL Configuration: add `http://localhost:5173` (and your deploy URL) to Site URL / Redirect URLs.
4. `cd pathpilot && cp .env.example .env` and fill in URL + anon key (Settings → API).
5. `npm install && npm run dev`

Never commit `.env` and never put the `service_role` key in the frontend.
