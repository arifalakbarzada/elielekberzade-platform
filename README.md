# elielekberzade.az — Online Learning Platform

Learning platform for a logic teacher: students take timed online exams, watch video lessons, read PDF books and track their progress, while the teacher manages all content from an admin panel.

**Live:** https://www.elielekberzade.az

> **Status: in active development.** I designed and built this project from scratch on my own (frontend, backend and deployment) and I continue to maintain and extend it. Some features are still in progress.

## Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS 4, Redux Toolkit, React Router, Chart.js, dnd-kit, react-pdf |
| Backend | Node.js, Express 5, MongoDB (Mongoose), JWT, bcrypt, Helmet |
| Storage / mail | Cloudflare R2 (S3-compatible) with signed URLs, transactional email |
| Hosting | Hetzner VPS: nginx (static frontend + API reverse proxy), PM2, Let's Encrypt; DNS on Cloudflare |

## Features

**Students**
- Sign-up with email verification, password reset, profile
- Timed online exams with server-side sessions, automatic scoring, results and answer review
- Video lessons with likes and comments
- PDF library with in-browser reader
- Leaderboard and activity tracking

**Admin panel**
- Exam builder and question bank (with image uploads)
- Video and PDF management, drag-and-drop ordering
- User management and role-based access
- Dashboard with charts and engagement metrics

**Security**
- JWT authentication with role middleware
- Rate limiting on auth endpoints
- Private files served via short-lived signed URLs

## Structure

```
src/            React app: pages/ (user, admin), layout/, toolkit/ (Redux), services/ (API)
src/backend/    Express API: routes/ controllers/ models/ middleware/ utils/
public/         static images and self-hosted fonts
```

## Running locally

```bash
# frontend
npm install && npm run dev

# backend (needs MongoDB, R2 and SMTP settings in src/backend/.env)
cd src/backend && npm install && npm run dev
```

## License

All rights reserved. Shared for portfolio review only; not licensed for reuse.
