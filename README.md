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

## Verification

```powershell
cd backend
npm test

cd ../frontend
npm run lint
npm run build
```
