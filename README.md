# IGNAVORA

AI-powered travel planner and outbound affiliate aggregator.

## Run locally

### Backend

```powershell
cd backend
Copy-Item .env.example .env
npm install
npm start
```

Configure MySQL and `GEMINI_API_KEY` in `backend/.env`.

### Frontend

```powershell
cd frontend
Copy-Item .env.local.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000`.

## Deploy to Render

The repository includes `render.yaml` for the frontend and API web services. In Render,
create a Blueprint from this GitHub repository and select the `main` branch. Render will
build the two services from their respective folders.

The project blueprint uses MySQL. Render provides managed Postgres rather than managed
MySQL, so create a MySQL database with a provider that permits TLS connections from Render.
When Render prompts for the backend's unsynced environment variables, enter the database
host, username, password, and database name, plus `GEMINI_API_KEY`. Keep these values in
Render's environment settings; never commit them. The database must already exist and
the database user must be allowed to create and modify tables. The Render configuration
uses TLS and skips `CREATE DATABASE` for this managed database.

The blueprint sets the frontend/API URLs to `ignavora-frontend.onrender.com` and
`ignavora-backend.onrender.com`. If Render assigns different service URLs, update
`CORS_ORIGIN` on the API and `NEXT_PUBLIC_API_URL` on the frontend to match, then redeploy.
The Free web services may sleep when idle, so the first request can take longer.

## Verification

```powershell
cd backend
npm test

cd ../frontend
npm run lint
npm run build
```
