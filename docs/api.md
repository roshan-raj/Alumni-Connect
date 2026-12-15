# API reference

All endpoints live under `/api` and speak JSON. Logging in sets an `HttpOnly` session cookie called `ac.sid`; the browser sends it back automatically, so there is no token to store.

Errors always look like `{ "message": "..." }`. Validation errors (status 400) also include the problems per field:

```json
{ "message": "Please check the highlighted fields.", "errors": { "email": ["Invalid email address"] } }
```

## Auth

| Method | Path | Who | What it does |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | anyone | Creates a member and logs them in. Returns the user (201). 409 if the email is taken. |
| POST | `/api/auth/login` | anyone | Body `{ email, password }`. Returns the user. 401 with the same message for a wrong password or unknown email. |
| POST | `/api/auth/logout` | anyone | Ends the session (204). |
| GET | `/api/auth/me` | member | The logged-in user, or 401. |

Register body:

```json
{
  "email": "asha@example.com",
  "username": "Asha Rao",
  "password": "at-least-8-characters",
  "usn": "4MT15CS001",
  "phone": "+91 98450 12345",
  "dob": "1997-08-14",
  "branch": "Computer Science",
  "location": "Mangaluru",
  "classOf": 2019
}
```

Login and register share a limit of 20 attempts per 15 minutes per IP address.

## Posts (members only)

| Method | Path | What it does |
| --- | --- | --- |
| GET | `/api/posts?limit=50` | Newest posts first (`limit` 1 to 100). |
| POST | `/api/posts` | Body `{ title, content, anonymous }`. The author is always the logged-in member. Anonymous posts show "Anonymous" and leave out the author id. |

## Contact form

| Method | Path | Who | What it does |
| --- | --- | --- | --- |
| POST | `/api/contact` | anyone | Body `{ name, email, phone?, message }`. Limited to 5 per 15 minutes per IP. |

## Admin (role `admin` only)

| Method | Path | What it does |
| --- | --- | --- |
| GET | `/api/admin/users` | All members, newest first. Password hashes are never included. |
| GET | `/api/admin/messages` | Contact-form messages, newest first (up to 200). |

Guests get 401, members get 403. To make someone an admin, see [development.md](development.md#making-an-admin).

## Other

| Method | Path | What it does |
| --- | --- | --- |
| GET | `/api/stats` | `{ members, posts }` counts for the landing page. Public. |
| GET | `/api/health` | `{ ok: true, db: true/false }`. Handy for uptime checks. |
