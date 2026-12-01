# TicketFlow

Production-oriented enterprise ticket management system built with Express, MongoDB, Mongoose, React, Vite, Tailwind CSS, and Material UI.

## Features

- JWT and HttpOnly cookie authentication
- EMPLOYEE, AGENT, and ADMIN role permissions
- Ticket creation, filtering, pagination, comments, status, assignment, and deletion rules
- Admin user role and account status management
- Responsive SaaS dashboard, loading and empty states, and toast notifications
- Zod validation, centralized API errors, Helmet, CORS, and login rate limiting

## Local setup

1. Create a MongoDB Atlas cluster and database user.
2. Allow your local IP under Atlas Network Access.
3. Copy `backend/.env.example` to `backend/.env` and set `MONGODB_URI`, `JWT_SECRET`, and credentials.
4. Copy `frontend/.env.example` to `frontend/.env`.
5. Install and run:

```bash
npm install --prefix backend
npm install --prefix frontend
npm run seed
npm run dev
```

Frontend: `http://localhost:5173`  
Backend: `http://localhost:5000`

Seeded development accounts:
- `admin@tickets.local`
- `agent@tickets.local`
- `employee@tickets.local`

Passwords come from `SEED_*_PASSWORD` variables in `backend/.env`; defaults are development-only and must be changed outside local use.

## Scripts

- `npm run dev` - run both applications
- `npm run build` - production build both applications
- `npm test` - run backend and frontend tests
- `npm run seed` - seed initial users

## API

Base URL: `/api`

Authentication: `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `POST /api/auth/register`.
Tickets: `POST /api/tickets`, `GET /api/tickets`, `GET /api/tickets/:id`, `PUT /api/tickets/:id`, `PATCH /api/tickets/:id/status`, `PATCH /api/tickets/:id/assign`, `POST /api/tickets/:id/comments`, `DELETE /api/tickets/:id`.
Users: `GET /api/users`, `GET /api/users/:id`, `PATCH /api/users/:id/role`, `PATCH /api/users/:id/status`.

Example login:

```http
POST /api/auth/login
Content-Type: application/json

{"email":"employee@tickets.local","password":"your-password"}
```

Example pagination response:

```json
{"success":true,"data":[],"pagination":{"total":0,"page":1,"limit":10,"totalPages":0}}
```

All write endpoints are validated by Zod and protected endpoints require JWT authentication. Employee data visibility and deletion rules are enforced by the backend; frontend route checks are only UX safeguards.
