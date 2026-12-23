# Smart Study Planner (MERN)

A beginner-friendly MERN mini project. Students can register, log in, manage their own study sessions, view today's plan, see reminder labels, and track daily progress.

## Requirements
- Node.js LTS and npm
- MongoDB Atlas account (or local MongoDB)
- VS Code

## 1. Backend setup
Open a terminal in the `server` folder:

```bash
npm install
```

Copy `.env.example` to `.env` and fill in:
- `MONGO_URI`: your MongoDB connection string
- `JWT_SECRET`: a long random secret
- `PORT=5000`
- `CLIENT_URL=http://localhost:5173`

Start backend:

```bash
npm run dev
```

API base URL: `http://localhost:5000/api`

## 2. Frontend setup
Open a second terminal in the `client` folder:

```bash
npm install
```

Copy `.env.example` to `.env`. Keep `VITE_API_URL=http://localhost:5000/api`.

Start frontend:

```bash
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

## 3. Test
1. Register a new account.
2. Add a study session for today with a reminder time.
3. Check Due Now / Upcoming labels on the dashboard.
4. Mark it Completed and confirm the daily summary changes.
5. Edit and delete a session.
6. Register a second account and confirm it cannot see the first account's sessions.

## API endpoints
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/sessions` (JWT required)
- `POST /api/sessions` (JWT required)
- `PUT /api/sessions/:id` (JWT required)
- `DELETE /api/sessions/:id` (JWT required)

All session database queries are filtered by the authenticated user ID.

## Reminder behaviour
Reminders are shown inside the app only. A pending session dated before today is Overdue. A pending session today whose reminder time has arrived is Due Now. Other pending sessions are Upcoming. The dashboard refreshes the label every 30 seconds while open.

## Security notes
- Never commit `.env` files to GitHub.
- Use a unique, long JWT secret.
- Use a MongoDB Atlas database user with a strong password.
- For production deployment, configure the frontend URL in `CLIENT_URL` and use HTTPS.
