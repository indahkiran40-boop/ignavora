# IGNAVORA

IGNAVORA is an AI-powered travel planner and outbound affiliate aggregator.

## Technology

- Frontend: Next.js App Router and Tailwind CSS
- Backend: Node.js and Express
- Database: PostgreSQL with `pg` connection pooling (Render-managed)
- AI: Google Gemini `gemini-3.5-flash-lite`
- Authentication: JWT and bcryptjs
- Affiliate tracking: internal redirect endpoint and SHA-256 IP hashing

## Core Experience

- Generate structured itineraries by destination, date, duration, traveler count, budget, travel style, and language.
- Save generated itineraries for logged-in users.
- Return hotel, activity, and flight affiliate links through the internal tracking endpoint.
- Provide public destination guides, legal pages, contact information, and an affiliate disclosure.
- Provide admin-only partner management and click statistics.

## Environment

Backend environment variables are documented in `backend/.env.example`.
Frontend environment variables are documented in `frontend/.env.local.example`.

No customer payments are processed directly by IGNAVORA.
