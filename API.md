# API Documentation

Base URL: `http://localhost:5000/api`

Send `Authorization: Bearer <token>` for API clients. The browser also receives an HttpOnly authentication cookie.

## Auth

- `POST /auth/register` - public registration creates EMPLOYEE only
- `POST /auth/login` - returns `{ token, user }`
- `POST /auth/logout` - clears cookie
- `GET /auth/me` - authenticated user

## Tickets

List supports `search`, `status`, `priority`, `page`, `limit`, `sortBy`, and `order`.

- `POST /tickets` - create
- `GET /tickets` - role-filtered list
- `GET /tickets/:id` - details
- `PUT /tickets/:id` - permitted field update
- `PATCH /tickets/:id/status` - Agent/Admin
- `PATCH /tickets/:id/assign` - Agent/Admin; nullable assignedTo unassigns
- `POST /tickets/:id/comments` - owner/Agent/Admin
- `DELETE /tickets/:id` - owner while OPEN, or Admin

## Users (Admin)

- `GET /users`
- `GET /users/:id`
- `PATCH /users/:id/role`
- `PATCH /users/:id/status`

## Errors

```json
{"success":false,"message":"Invalid email or password"}
```

Status codes: 400 validation, 401 unauthenticated, 403 forbidden, 404 missing, 409 conflict, 500 server error.
