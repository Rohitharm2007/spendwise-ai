# SpendWise AI – Smart Daily Expense & Food Tracker

A full-stack expense tracker with AI-generated spending insights.

## Stack
- **Backend:** Python Flask + SQLAlchemy (SQLite locally, PostgreSQL when deployed) + JWT auth
- **Frontend:** React (Vite) + Recharts, installable as a PWA and packaged as an Android app (Capacitor)

## Run the backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
python app.py
```
Backend runs on **http://localhost:5000**, using a local SQLite file by default.

## Run the frontend

```bash
cd frontend
npm install
npm run dev
```
Frontend runs on **http://localhost:5173** (auto-proxies `/api` calls to the Flask backend).

## Deploying to the internet (so the app works anywhere, not just your laptop)

This is required if you want to install this as a real Android app, or use it
away from your home Wi-Fi.

### 1. Database — use a real persistent database, not local SQLite

Free hosting platforms (like Render's free tier) reset their filesystem on
every restart, which **deletes a local SQLite file** and all your data with
it. Use a free hosted Postgres database instead:

1. Create a free database at [neon.tech](https://neon.tech) (no card required)
2. Copy the connection string it gives you (starts with `postgresql://`)
3. Set it as an environment variable named `DATABASE_URL` on your hosting
   platform (e.g. Render → your service → Environment tab)

The backend automatically uses `DATABASE_URL` if it's set, and falls back to
local SQLite otherwise — no code changes needed either way.

### 2. Backend — deploy to Render (free tier)

1. Push this repo to GitHub
2. On [render.com](https://render.com) → New → Web Service → connect the repo
3. Settings:
   - Root Directory: `backend`
   - Build Command: `pip install -r requirements.txt`
   - Start Command: `python app.py`
4. Add the `DATABASE_URL` environment variable from step 1
5. Deploy — you'll get a URL like `https://your-app.onrender.com`

### 3. Frontend — deploy to Netlify (free tier)

1. In `frontend/`, create a `.env` file (copy `.env.example`) with:
   ```
   VITE_API_URL=https://your-app.onrender.com
   ```
2. Build: `npm run build`
3. Drag the resulting `frontend/dist` folder onto [netlify.com](https://netlify.com)'s manual deploy page
4. You'll get a live URL — this is what you use for PWA install or to generate an Android APK (see `MOBILE_APP_GUIDE.md`)

## First use

1. Open http://localhost:5173
2. Sign up with a name, email, and password
3. Add an expense (item, amount, category, and time slot — or leave time slot on "auto-detect")
4. Check the Dashboard, Weekly, Monthly, AI Insights, and Budget tabs

## Using it on your phone or tablet (same Wi-Fi)

Both servers are already configured to be reachable from other devices on
your network:

1. Keep both `python app.py` and `npm run dev` running on your laptop.
2. Find your laptop's local IP address:
   - Windows: `ipconfig` → look for "IPv4 Address" (e.g. `192.168.1.5`)
   - Mac/Linux: `ifconfig` or `ip addr`
3. On your phone/tablet (connected to the **same Wi-Fi**), open a browser and go to:
   ```
   http://<your-laptop-ip>:5173
   ```
   e.g. `http://192.168.1.5:5173`

Your laptop must stay on and both servers must keep running while you use the app on another device.

## Project structure

```
spendwise-ai/
├── backend/
│   ├── app.py              # Flask entry point
│   ├── models.py           # User & Expense models
│   ├── routes/              # auth, expenses, analytics, ai_insights, budget
│   ├── utils/
│   │   ├── auth_helper.py  # JWT decorator
│   │   └── predictor.py    # AI insight logic (explainable statistics)
│   └── requirements.txt
└── frontend/
    └── src/
        ├── api/api.js
        ├── pages/           # Login, Signup
        └── components/      # Dashboard, AddExpense, DailyView,
                              # WeeklyAnalysis, MonthlyAnalysis,
                              # AIInsights, BudgetTracker
```

## How the AI insights work

No black-box ML — every number is explainable statistics, so it's easy to
describe in a viva:

- **Estimated monthly spend** = (this week's total ÷ days elapsed this week) × 30
- **Category share** = category total ÷ month total × 100
- **Trend** = compares this week's daily average to last week's (>10% change = increasing/decreasing)
- **Saving tip** = triggered when any category exceeds 25% of monthly spend

## Deploying online (so it works from any device, not just your laptop)

If you deploy this to a free hosting platform (Render, Railway, etc.), **you must use a real hosted database, not SQLite** — free tiers wipe local files (including SQLite) every time the server restarts, and your data will disappear.

1. Create a free Postgres database at [neon.tech](https://neon.tech) (no card required)
2. Copy the connection string it gives you
3. On your hosting platform, set an environment variable:
   ```
   DATABASE_URL=postgresql://user:password@your-neon-host/dbname
   ```
4. The backend automatically uses this instead of SQLite when `DATABASE_URL` is set (see `backend/app.py`) — no code change needed beyond setting the variable.

Locally (`python app.py` on your laptop), it still uses SQLite automatically — no setup needed for local dev.

## Deploying the frontend (Netlify) — routing fix included

`frontend/public/_redirects` is already included, which tells Netlify to send every route (`/login`, `/weekly`, `/monthly`, etc.) to `index.html` so React Router can handle it client-side. Without this file, refreshing or directly opening any page other than the homepage shows a "Page not found" error. This file is automatically copied into `dist` on every build — no extra steps needed.

## Forgot password (email setup)

Forgot-password emails are sent via free Gmail SMTP — no paid email service needed. To enable it:

1. On the Gmail account you want to send from, turn on 2-Step Verification: [myaccount.google.com/security](https://myaccount.google.com/security)
2. Create an App Password: [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords) → choose "Mail" → copy the 16-character code
3. On your hosting platform (Render/Cloud Run), set these environment variables:
   ```
   SMTP_USER=youraccount@gmail.com
   SMTP_PASSWORD=<the 16-character app password, not your real Gmail password>
   FRONTEND_URL=https://your-site.netlify.app
   ```
4. `FRONTEND_URL` is used to build the reset link inside the email (e.g. `https://your-site.netlify.app/reset-password?token=...`) — set it to your live Netlify URL.

If these variables aren't set, the "forgot password" endpoint still works (returns a success message either way, so it doesn't leak which emails are registered) but no email actually gets sent — check your backend logs for a warning in that case.

Each email can only be used to create **one** account — enforced both at signup and at the database level (duplicate emails, including different capitalization, are rejected).

## Notes

- Time slot is auto-detected from the current hour (Morning 5am–12pm, Evening 12pm–6pm, Night 6pm–5am) but can be overridden per expense.
- Date/month rollovers are computed server-side from `datetime.now()`, so nothing needs manual updating.
- Change `JWT_SECRET` in `backend/routes/auth.py` / `utils/auth_helper.py` (or set the `JWT_SECRET` env var) before deploying anywhere real.
