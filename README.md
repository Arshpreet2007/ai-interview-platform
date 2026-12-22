<div align="center">

# 🎯 AI Interview Platform

### Practice interviews with AI. Get scored instantly. Know exactly what to learn next.

[![Live Demo](https://img.shields.io/badge/🚀_Live_Demo-Open_App-6366f1?style=for-the-badge)](https://ai-interview-platform-qi45.vercel.app)

![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=flat&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)
![NestJS](https://img.shields.io/badge/NestJS-E0234E?style=flat&logo=nestjs&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=flat&logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat&logo=postgresql&logoColor=white)
![OpenAI](https://img.shields.io/badge/OpenAI-412991?style=flat&logo=openai&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat&logo=tailwindcss&logoColor=white)

</div>

> ⏳ **Heads up:** the backend runs on a free hosting plan, so the first request can take up to a minute while the server wakes up.

---

## 📖 Overview

Interview prep is stressful, and generic question lists don't tell you *how well* you answered. **AI Interview Platform** fixes that. Pick a topic and difficulty, answer AI-generated questions, and get a score, strengths, improvements, and a model answer for every response. Upload your resume to get questions tailored to your background, and generate a visual learning roadmap for any skill you want to improve.

## ✨ Features

### 🎤 Practice
- AI-generated questions by topic and difficulty (Easy, Medium, Hard)
- Resume upload to personalise questions to your experience
- Per-answer scoring with strengths, improvements, and a model answer
- Separate scoring rubrics for technical and HR questions

### 🗺️ Learning Roadmaps
- Generate a visual learning path for any topic
- Main path with optional branches; steps unlock as you progress
- Progress is saved, and past roadmaps can be reopened any time

### 📊 Progress Tracking
- Interview history with search and pagination
- Analytics: score trends, score distribution, strengths and weak areas
- Personalised "focus area" suggestion based on your weakest topic

### 🔐 Account and Support
- JWT authentication with optional two-factor authentication (2FA)
- Support tickets with admin replies, plus live chat
- Admin panel for users, categories, tickets and analytics
- Dark mode and three languages: English, Hindi, Punjabi

## 🏗️ Architecture

```
  Browser (Next.js · Vercel)
            │  HTTPS + JWT
            ▼
  NestJS REST API (Render)
      ├── Prisma ──► PostgreSQL (Neon)
      └── OpenAI API
```

All AI requests go through the backend, so API keys never reach the browser.

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Next.js, React, TypeScript, Tailwind CSS |
| **Backend** | NestJS, TypeScript, Passport JWT |
| **Database** | PostgreSQL (Neon) with Prisma ORM |
| **AI** | OpenAI API |
| **Hosting** | Vercel (frontend), Render (backend) |
## 📸 Screenshots

| Dashboard | Practice |
|---|---|
| ![Dashboard](dashboard.png) | ![Practice](practice.png) |

| Roadmap | Resume Upload |
|---|---|
| ![Roadmap](roadmap.png) | ![Resume](resume.png) |
## 🚀 Getting Started

### Prerequisites
- Node.js 18 or newer
- A PostgreSQL database (a free [Neon](https://neon.tech) project works)
- An [OpenAI API key](https://platform.openai.com)

### 1. Clone

```bash
git clone https://github.com/Arshpreet2007/ai-interview-platform.git
cd ai-interview-platform
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Fill in `backend/.env`:

```env
DATABASE_URL=postgresql://user:password@host/dbname?sslmode=require
JWT_SECRET=your-long-random-string
TWO_FACTOR_ENCRYPTION_KEY=your-random-key
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4o-mini
PORT=4000
```

Create the tables and start the server:

```bash
npx prisma generate
npx prisma migrate deploy
npm run start:dev
```

The API runs at `http://localhost:4000/api` (health check: `/api/health`).

### 3. Frontend

In a second terminal:

```bash
cd frontend
npm install
echo "NEXT_PUBLIC_API_URL=http://localhost:4000" > .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), sign up, and start practising.

## 🔌 API Overview

All routes are prefixed with `/api`. Most require a JWT.

| Area | Routes |
|---|---|
| Auth | `POST /auth/register` · `POST /auth/login` · `GET /auth/me` · `DELETE /auth/delete-account` |
| 2FA | `POST /auth/2fa/setup` · `POST /auth/2fa/verify` |
| Sessions | `POST /sessions` · `GET /sessions` · `GET /sessions/:id` · `POST /sessions/:id/answers` |
| Roadmaps | `POST /roadmaps/generate` · `POST /roadmaps` · `GET /roadmaps` · `PATCH /roadmaps/:id` · `DELETE /roadmaps/:id` |
| Resume | `POST /resume/upload` |
| Tickets | `POST /tickets` · `GET /tickets` · `GET /tickets/:id` |
| Chat | `POST /chat/conversations` · `GET /chat/conversations` · `POST /chat/conversations/:id/messages` |
| Other | `GET /categories` · `GET /notifications` · `GET /health` |

## ☁️ Deployment

**Backend (Render)**
- Root directory: `backend`
- Build: `npm install && npx prisma generate && npm run build`
- Start: `node dist/src/main`
- Env vars: `DATABASE_URL`, `JWT_SECRET`, `TWO_FACTOR_ENCRYPTION_KEY`, `OPENAI_API_KEY`, `OPENAI_MODEL`

**Frontend (Vercel)**
- Root directory: `frontend`
- Env var: `NEXT_PUBLIC_API_URL` set to your Render URL (no trailing slash)

CORS allows `http://localhost:3000` and any `*.vercel.app` origin. Add a custom domain in `backend/src/main.ts` if you use one.

## 🔒 Security

- `.env` files are never committed; secrets live only in the hosting dashboards.
- AI keys stay on the server. Nothing secret is behind a `NEXT_PUBLIC_` variable.
- If you deploy your own copy, set a monthly spending limit on your OpenAI account.

## 🗺️ Roadmap

- [ ] Voice-based mock interviews
- [ ] Downloadable feedback reports (PDF)
- [ ] More interview categories
- [ ] Automated tests and CI

## 👤 Author

**Arshpreet** · [GitHub](https://github.com/Arshpreet2007)

⭐ If this project helped you, consider giving it a star.
