# IGNAVORA V1.0 — Staging and recovery

## Source of truth
Repository: https://github.com/indahkiran40-boop/ignavora
Branch: ignavora/production-readiness. PR #1. Do not merge or deploy production without approval.
Master plan: docs/MASTER_DEVELOPMENT_PLAN.md.

## Staging
Frontend: https://ignavora-staging-frontend.onrender.com (Render Free, Singapore, auto-deploy disabled). Backend staging not provisioned. Frontend points to https://ignavora-staging-backend.onrender.com. Existing services must remain unchanged.

## Database
Existing ignavora-db is Free and expires 2027-01-11 according to Render metadata. A second free instance was rejected. Planned schema ignavora_staging, with separate least-privilege credentials; schema not yet created. Render SQL connector is read-only. Never point staging at public schema. APP_ENV=staging, DB_SCHEMA=ignavora_staging, DATABASE_URL supplied securely. Schema isolation is not full security isolation. Export authorized data before expiry using pg_dump and store encrypted off-host; no backup has yet been made.

## AI and secrets
AI_PROVIDER=openrouter selects hardcoded openrouter/free; OPENROUTER_API_KEY required. Gemini remains selectable, not automatic fallback. Set secrets directly in Render; rotate any previously disclosed credentials. JWT_SECRET at least 32 characters, distinct from production. CORS_ORIGIN must match staging frontend. Never commit keys, database URLs or user data.

## Recovery and release gates
Clone the branch, install dependencies with npm ci in backend and frontend, run CI tests/lint/build. Recreate free services only after checking current limits. Provision isolated database credentials and schema, configure secrets, verify backend health, redeploy frontend after CI success, then test itinerary, authentication, persistence and access isolation. Verify AI provider live response. No paid services without approval.

## Known status
CI run 11 succeeded for 8d535d6. Later commits da1a7d2 (frontend error message) and 1d6d1d8 (OpenRouter integration) require verification and deployment. Frontend preview exists; end-to-end itinerary generation is not verified. No database backup or secret rotation has been performed.

## 2026-12-13 staging update
Owner authorized disposable isolated staging storage; do not connect staging to the existing production database. Prefer ephemeral SQLite or a bounded temporary adapter, explicitly gated to staging. PostgreSQL migration remains a release requirement. Frontend commit d8c22fb adds country-filtered city suggestions, manual entry and explicitly labeled non-AI browser demo. CI #19 passed (https://github.com/indahkiran40-boop/ignavora/actions/runs/49016957159). Render frontend deploy dep-dceqs4bl550s73eu0dgg was triggered for that exact commit; live status and browser smoke test remain pending. Local demo stores only the latest itinerary; it is not account persistence or verified travel inventory. Backend staging and new AI credentials remain pending. Never use previously disclosed secrets.
