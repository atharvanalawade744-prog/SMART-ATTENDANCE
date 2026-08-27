# SmartAttend — backend + deployment

This repo contains the **SmartAttend** frontend (`public/index.html`, unchanged
visually) wired up to a real backend, structured as a single Vercel project:

```
smartattend/
├── public/
│   └── index.html        ← the frontend (static, served by Vercel)
├── api/                   ← Vercel serverless functions (the backend)
│   ├── auth/
│   │   ├── signup.js
│   │   └── login.js
│   ├── leaves.js
│   ├── leaves/[id].js
│   ├── me.js
│   ├── roster.js
│   ├── attendance.js
│   └── stats.js
├── lib/                   ← shared backend code (db, models, auth, helpers)
├── scripts/seed.js        ← one-time demo-data seeder
├── vercel.json
├── package.json
├── .env.example
└── .gitignore
```

Because the frontend and API live in **one Vercel project**, there's no CORS
setup to worry about — the browser calls `/api/...` on the same origin.

## What changed vs. the original file

The original HTML kept everything (accounts, roster, attendance, leave
requests) in `localStorage`, so nothing was shared between users or devices.
Now:

- **Accounts** are stored in MongoDB, passwords hashed with bcrypt.
- **Login/signup** issue a JWT, which the frontend stores in `localStorage`
  (`sa_token`) and sends as `Authorization: Bearer <token>` on every request.
- **Roster, attendance records, and leave requests** all live in MongoDB and
  are shared across every device/user.
- The dashboard charts still "look great instantly" — the `/api/stats`
  endpoint blends any real attendance you record with the same deterministic
  demo percentages the original file generated, so nothing looks empty on
  day one.

The visual design, CSS, and layout were **not touched** — only the
data-plumbing inside `<script>` changed from `localStorage` calls to `fetch`
calls against `/api/...`.

## 1. Get a MongoDB connection string

1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user and allow network access from anywhere (0.0.0.0/0)
   for simplicity, or from Vercel's IPs.
3. Copy the connection string — it looks like:
   `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/smartattend?retryWrites=true&w=majority`

## 2. Push to GitHub

```bash
git init
git add .
git commit -m "SmartAttend with backend"
git branch -M main
git remote add origin https://github.com/<you>/smartattend.git
git push -u origin main
```

## 3. Deploy on Vercel

1. Go to [vercel.com/new](https://vercel.com/new) and import the GitHub repo.
2. Vercel will auto-detect the `public/` static output and the `api/`
   serverless functions — no build command is needed.
3. Add two **Environment Variables** in the Vercel project settings:
   - `MONGODB_URI` — your Atlas connection string
   - `JWT_SECRET` — any long random string (e.g. generate one with
     `openssl rand -hex 32`)
4. Click **Deploy**.

## 4. Seed demo data (once)

Run this from your own machine, pointed at the same database (locally, so
you need Node + the repo's dependencies installed):

```bash
npm install
MONGODB_URI="paste-your-connection-string" npm run seed
```

This creates the two demo accounts and the mock student rosters for every
department, exactly like the original file did automatically:

- Faculty — `faculty@college.edu` / `pass1234`
- Student — `student@college.edu` / `pass1234`

You only need to run this once per database — it skips anything that
already exists.

## 5. Local development (optional)

```bash
npm install
npm i -g vercel      # if you don't have the Vercel CLI
vercel dev           # serves public/ + api/ together, reading .env.local
```

Copy `.env.example` to `.env.local` and fill in your own `MONGODB_URI` and
`JWT_SECRET` first.

## API reference

| Method | Path                  | Auth        | Purpose                                   |
|--------|-----------------------|-------------|--------------------------------------------|
| POST   | `/api/auth/signup`    | —           | Create an account                          |
| POST   | `/api/auth/login`     | —           | Log in, returns a JWT                      |
| GET    | `/api/me`             | any user    | Resume a session from the stored token     |
| GET    | `/api/roster`         | any user    | `?branch=cse` → list of students           |
| GET    | `/api/attendance`     | any user    | `?branch=&date=` → that day's roll call    |
| POST   | `/api/attendance`     | faculty     | Save a day's roll call                     |
| GET    | `/api/stats`          | any user    | `?branch=&studentId=` → chart data         |
| GET    | `/api/leaves`         | any user    | Own (student) or department (faculty) list |
| POST   | `/api/leaves`         | student     | File a leave request                       |
| PATCH  | `/api/leaves/:id`     | faculty     | Approve/reject a request                   |
