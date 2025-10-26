# UnHinged REST API 

## Overview

- **Base URL (dev):** `http://127.0.0.1:8000`
- **All responses:** JSON
- **Auth:** JWT 
- **access** token in `Authorization: Bearer <token>` header; **refresh** token stored as an **HttpOnly cookie**.
- **Status codes:** Conventional HTTP codes (200/201/204/400/401/403/404/500).

The backend also exposes Djoser endpoints for registration, activation, and password reset.

## Table of Contents

1. [Authentication](#authentication)
2. [Me & Profile](#me--profile)
3. [Lookups](#lookups)
4. [Profile Photos](#profile-photos)
5. [Prompts & Responses](#prompts--responses)
6. [Matching](#matching)
7. [Real-Time Chat (REST)](#real-time-chat-rest)
8. [Admin APIs](#admin-apis)
9. [Error Handling](#error-handling)
10. [Authentication Flow](#authentication-flow)
11. [CRUD Coverage](#crud-coverage)
13. [Endpoint Index](#endpoint-index)

---

## Authentication

**Routes**

| Endpoint                 | Method | Auth | Purpose                                                                        |
| ------------------------ | ------ | ---- | -----------------------------------------------------------------------------  |
| `/api/auth/jwt/create/`  | POST   | No    | Exchange email/password for **access** (JSON) + **refresh** (HttpOnly cookie) |
| `/api/auth/jwt/refresh/` | POST   | No    | Rotate **refresh** (from cookie) and return a new **access**                  |
| `/api/auth/jwt/logout/`  | POST   | No    | Blacklist current **refresh** and delete the cookie                           |

### Login (create)

**POST** `/api/auth/jwt/create/`

```json
{ "email": "user@example.com", "password": "••••••••" }
```

**200 OK**

```json
{ "access": "eyJhbGciOi..." }
```

* Sets `refresh` as an **HttpOnly** cookie via `Set-Cookie`.

**401**

```json
{ "detail": "Invalid Credentials" }
```

### Refresh (silent re-auth)

**POST** `/api/auth/jwt/refresh/` *(no body; server reads cookie)*

**200 OK**

```json
{ "access": "eyJhbGciOi..." }
```

**401**

```json
{ "detail": "No refresh cookie" }
```

Or

```json
{ "detail": "Invalid or expired refresh token" }
```

### Logout

**POST** `/api/auth/jwt/logout/` → **204 No Content**

**Related Djoser routes** (examples):

* `POST /api/auth/users/` (register)
* `POST /api/auth/users/activation/`
* `POST /api/auth/users/reset_password/`
* `POST /api/auth/users/reset_password_confirm/`

**Frontend redirects:**

* `/server/activate/<uid>/<token>/` → `http://localhost:5173/activate/...`
* `/server/reset-password/<uid>/<token>/` → `http://localhost:5173/reset-password/...`

---

## Me & Profile

| Endpoint               | Method | Auth   | Purpose                                |
| ---------------------- | ------ | ------ | -------------------------------------- |
| `/api/me/`             | GET    | Yes    | Get current user profile               |
| `/api/update-profile/` | POST   | Yes    | Partial update of current user profile |

### Get Me

**GET** `/api/me/` → **200 OK**

```json
{
  "id": "a0e2c7ff-...",
  "email": "user@example.com",
  "first_name": "Test",
  "last_name": "User",
  "userdetails": {
    "age": 22,
    "gender": "Female",
    "ethnicity": "…",
    "university": "USYD",
    "degree_level": "Bachelor",
    "intentions": "Dating",
    "religion": "…"
  },
  "photos": [ ... ],
  "prompts": [ ... ]
}
```

### Update Profile (partial)

**POST** `/api/update-profile/`

```json
{
  "first_name": "Test",
  "last_name": "User",
  "userdetails": {
    "age": 22,
    "gender_id": "…",
    "university_id": "…"
  }
}
```

**200 OK** → `{ "message": "Profile updated successfully" }`

**400** → DRF field errors

---

## Lookups

| Endpoint        | Method | Auth | Purpose                                         |
| --------------- | ------ | ---- | ----------------------------------------------- |
| `/api/lookups/` | GET    | No   | Fetch dropdown values (gender, ethnicity, etc.) |

**GET** `/api/lookups/` → **200 OK**

```json
{
  "gender": [ {"id":"…","name":"Female"}, ... ],
  "sexuality": [ ... ],
  "ethnicity": [ ... ],
  "intentions": [ ... ],
  "wam": [ ... ],
  "degree_level": [ {"id":"BACHELOR","name":"Bachelor"} ],
  "faculty": [ ... ],
  "university": [ ... ],
  "religion": [ ... ]
}
```

---

## Profile Photos

| Endpoint       | Method | Auth | Purpose                            |
| -------------- | ------ | ---- | ---------------------------------- |
| `/api/photos/` | GET    | Yes  | List my photos                     |
| `/api/photos/` | POST   | Yes  | Upload a photo          |
| `/api/photos/` | DELETE | Yes  | Delete by `photo_id` **or** `slot` |

### List

**GET** `/api/photos/` → **200**

```json
[
  {"id":"…","slot":1,"url":"https://..."},
  {"id":"…","slot":2,"url":"https://..."}
]
```

### Upload

**POST** `/api/photos/` *(multipart form-data)*

* `file`: image binary
* optional `slot`: integer (1..N)

**201 Created** → `{"id":"…","slot":1,"url":"https://..."}`

### Delete

**DELETE** `/api/photos/`

```json
{ "photo_id": "uuid-here" }
```

**or**

```json
{ "slot": 2 }
```

**200** → `{ "message": "Photo deleted successfully." }`

**404** if not found · **400** if neither provided

> Alias: `/api/upload-photos/` maps to the same view.

---

## Prompts & Responses

| Endpoint                  | Method | Auth | Purpose                               |
| ------------------------- | ------ | ---- | ------------------------------------- |
| `/api/prompts/`           | GET    | No   | List all prompts                      |
| `/api/prompts/responses/` | GET    | Yes  | List my saved responses               |
| `/api/prompts/responses/` | POST   | Yes  | **Create/Update** response for a slot |

### List prompts

**GET** `/api/prompts/` → **200**

```json
[
  {"id":"…","question":"My ideal Sunday...","category":"Lifestyle"}
]
```

### My responses

**GET** `/api/prompts/responses/` → **200**

```json
[
  {
    "id":"…",
    "slot":1,
    "prompt":{"id":"…","question":"My ideal Sunday..."},
    "response_text":"Brunch, walk, and books."
  }
]
```

### Create/Update response

**POST** `/api/prompts/responses/`

```json
{ "slot": 1, "prompt": "My ideal Sunday...", "response_text": "…" }
```

*or*

```json
{ "slot": 1, "prompt": "2c2c6c7a-...", "response_text": "…" }
```

**200 OK** (updated) **or** **201 Created**

**400** → `{ "error": "Missing prompt or slot." }`

---

## Matching

| Endpoint             | Method | Auth | Purpose                               |
| -------------------- | ------ | ---- | ------------------------------------- |
| `/api/matches/next/` | GET    | Yes  | Next candidate profile by preferences |

**Query params**

* `after` *(optional UUID)*: pagination cursor; returns the next user `id > after` (wraps if needed)

**200 OK**

```json
{
  "cursor": "uuid-of-candidate",
  "profile": { ... },
  "photos": [ ... ],
  "prompts": [ ... ]
}
```

**400** if preferences not set · **404** if no matches

---

## Real-Time Chat (REST)

| Endpoint                                      | Method | Auth | Purpose                 |
| --------------------------------------------- | ------ | ---- | ----------------------- |
| `/api/chats/`                                 | GET    | yes  | List my chats           |
| `/api/chats/`                                 | POST   | yes  | Create a 1‑1 chat       |
| `/api/chats/<chat_id>/messages/`              | GET    | yes  | List messages in a chat |
| `/api/chats/<chat_id>/messages/`              | POST   | yes  | Send a message          |
| `/api/chats/<chat_id>/messages/<message_id>/` | GET    | yes  | Get a single message    |
| `/api/chats/<chat_id>/messages/<message_id>/` | DELETE | yes  | Delete a message        |

**WebSocket endpoint (client):** `ws://127.0.0.1:8000/ws/chats/<chat_id>/?token=<ACCESS>`

* REST is the for listing/history; WebSockets deliver real‑time events.

---

## Admin APIs

> Requires custom `IsAdmin` permission and a valid `Admin` record for the user.

| Endpoint                     | Method | Auth    | Purpose                                     |
| ---------------------------- | ------ | ------- | ------------------------------------------- |
| `/api/admin/users/`          | GET    | Admin   | List non-staff/non‑superuser users          |
| `/api/admin/users/status/`   | POST   | Admin   | Activate/Deactivate a user + moderation log |
| `/api/admin/reports/`        | GET    | Admin   | List reports                                |
| `/api/admin/reports/status/` | POST   | Admin   | Update report case status                   |
**Update user status (example)**

```json
{ "user_id":"uuid", "status":"Inactive", "reason":"Spam profile" }
```

**Update report status (example)**

```json
{ "report_id":"uuid", "case_status":"Resolved" }
```

---

## Error Handling

* **400 Bad Request** — invalid/missing fields (`{"error":"..."}` or DRF field errors)
* **401 Unauthorized** — missing/invalid access or refresh issues
* **403 Forbidden** — permission denied (admin‑only)
* **404 Not Found** — resource not found
* **500 Internal Server Error** — unexpected server error

---

## Authentication Flow

1. **Login** → `POST /api/auth/jwt/create/` → store `access` in memory; refresh cookie set by server.
2. **Use access** → add `Authorization: Bearer <access>` to protected requests.
3. **On 401** → call `POST /api/auth/jwt/refresh/` (no body). If OK, retry original request with new `access`.
4. **Logout** → `POST /api/auth/jwt/logout/`.

---

## CRUD Coverage

* **Create**: chats (POST), messages (POST), prompt responses (POST), photos (POST), Djoser user registration (POST)
* **Read**: me (GET), lookups (GET), photos (GET), prompts (GET), prompt responses (GET), chats/messages (GET), admin lists (GET)
* **Update**: profile (POST partial), prompt response upsert, admin report status, admin user status
* **Delete**: messages (DELETE), photos (DELETE), logout (blacklists refresh)
---

## Endpoint Index

* **Auth:** `/api/auth/jwt/create/`, `/api/auth/jwt/refresh/`, `/api/auth/jwt/logout/`
* **Me/Profile:** `/api/me/`, `/api/update-profile/`
* **Lookups:** `/api/lookups/`
* **Photos:** `/api/photos/` (GET/POST/DELETE), `/api/upload-photos/` (alias)
* **Prompts:** `/api/prompts/`
* **Prompt Responses:** `/api/prompts/responses/` (GET/POST)
* **Matching:** `/api/matches/next/`
* **Chats:** `/api/chats/` (GET/POST); `/api/chats/<chat_id>/messages/` (GET/POST); `/api/chats/<chat_id>/messages/<message_id>/` (GET/DELETE)
* **Admin:** `/api/admin/users/`, `/api/admin/users/status/`, `/api/admin/reports/`, `/api/admin/reports/status/`
* **Server HTML:** `/server/`, `/api/` (home pages)
* **Frontend redirects:** `/server/activate/<uid>/<token>/`, `/server/reset-password/<uid>/<token>/`

---
