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

Configure PostgreSQL and `GEMINI_API_KEY` in `backend/.env`.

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

The deployment uses Render Postgres, provisioned automatically by the Blueprint and
connected to the backend over Render's private network. Render generates the JWT secret
and provides the database connection string. Enter `GEMINI_API_KEY` and the initial admin
name, email, and password in Render's environment prompt. Use a unique password of at
least 12 characters. The backend hashes it before saving the account. Never commit these
secrets to GitHub or send them in chat.

The blueprint sets the frontend/API URLs to `ignavora-frontend.onrender.com` and
`ignavora-backend.onrender.com`. If Render assigns different service URLs, update
`CORS_ORIGIN` on the API and `NEXT_PUBLIC_API_URL` on the frontend to match, then redeploy.
The Free web services may sleep when idle, so the first request can take longer. Render's
Free Postgres is for evaluation and expires after its current free-term limit; upgrade the
database plan before using it for persistent production data.

## Verification

```powershell
cd backend
npm test

cd ../frontend
npm run lint
npm run build
```
