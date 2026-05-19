# AI-Driven Learning Platform — Mini MVP

A small full-stack learning platform: users register, pick a **Category → Sub-category**, send a **prompt** to the AI, and receive a **lesson-like response**. All prompts are stored as the user's learning **history**. Admins get a paginated/filterable dashboard listing all users and prompts.

## Tech stack

- **Backend:** Node.js + Express + TypeScript, Mongoose (MongoDB), JWT auth, Swagger/OpenAPI docs, OpenAI integration.
- **Frontend:** React 18 + TypeScript + Vite + Tailwind CSS + React Router + react-markdown.
- **Database:** MongoDB.
- **Container:** Docker + Docker Compose.

## Quick start (Docker — recommended)

```bash
cd learning-platform
# copying the .env.example file:
cp backend/.env.example backend/.env
docker compose up --build
# in another terminal, seed categories:
docker compose exec backend npm run seed
```

- Frontend: http://localhost:5173
- API: http://localhost:4000
- Swagger UI: http://localhost:4000/api/docs
- OpenAPI JSON: http://localhost:4000/api/openapi.json

## Local dev (without Docker)

Requires Node 20+ and a configured MONGO_URI in the .env file.

```bash
# backend
cd backend
# copying the .env.example file:
cp .env.example .env
npm install
npm run seed
npm run dev      # → http://localhost:4000

# frontend
cd ../frontend
# copying the .env.example file:
cp .env.example .env
npm install
npm run dev      # → http://localhost:5173
```

## Auth & Admin

- Auth uses JWT (Bearer token in `Authorization` header).
- Admins see an extra `Admin` tab with two separate sections: a paginated users list, and all user prompts filterable by categories.
- Admins can manage user roles: promoting regular users to admins, or demoting other admins back to regular users.
# Admin Test Credentials
To log in as an administrator and explore the dashboard, use the following pre-configured credentials:
- **Phone:** `0500000000`
- **Password:** `admin123`

## OpenAI integration

- Set `OPENAI_API_KEY` in `backend/.env` to enable real AI lessons.
- If left empty, the backend returns a structured **mock lesson** so the app remains fully functional offline.
- Model is configurable via `OPENAI_MODEL` (defaults to `gpt-4o-mini`).

## Data model

- **User** — `name`, `phone` (unique), `password` (bcrypt), `role` (`user` | `admin`), `createdAt`.
- **Category** — `name` (unique).
- **SubCategory** — `name`, `category_id` (ref Category). Unique per `(name, category_id)`.
- **Prompt** — `user_id`, `category_id`, `sub_category_id`, `prompt`, `response`, `created_at`.
# Database integration
- Set `MONGO_URI` in `backend/.env` with your MongoDB connection string to connect the backend to the database.
- If left empty, the backend defaults to a local MongoDB instance (`mongodb://mongo:27017/learning_platform`).

## Architectural notes & assumptions

- **Layered architecture:** `routes → controllers → services → models`. Controllers stay thin; business logic and external IO live in services.
- **Validation:** all inputs validated via Zod (`middleware/validate.ts`) before reaching controllers. Mongoose adds a second schema-level guarantee.
- **Error handling:** centralized error middleware translates `ZodError` (400), `HttpError` (custom status), and unexpected errors (500) into consistent JSON `{ error, details? }`.
- **Auth:** stateless JWT. Tokens are signed with `JWT_SECRET` and include `sub` (user id) and `role`. Admin routes are gated by `requireAdmin`.
- **Phone-based identity:** users authenticate by phone + password.
- **OpenAI fallback:** mock response keeps the demo working without an API key. Production code-path is identical otherwise.
- **CORS:** restricted to `CLIENT_ORIGIN` (defaults to `http://localhost:5173`).

## Bonus features included

- TypeScript on both frontend and backend
- JWT-based authentication
- Pagination + filtering in admin dashboard
- Docker Compose for one-command spin-up
