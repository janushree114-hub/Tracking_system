# Backend — Cybersecurity Incident Response & Vulnerability Tracking System

Django REST Framework API.

## Setup

```bash
cd backend
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env            # edit SECRET_KEY for production

python manage.py makemigrations accounts assets incidents vulnerabilities reports
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

API will be live at `http://localhost:8000/api/`.
Swagger docs: `http://localhost:8000/api/docs/`.
Django admin: `http://localhost:8000/admin/`.

## Key endpoints

| Purpose | Endpoint |
|---|---|
| Login (JWT) | `POST /api/auth/login/` |
| Refresh token | `POST /api/auth/token/refresh/` |
| Register | `POST /api/auth/register/` |
| My profile | `GET/PATCH /api/auth/me/` |
| Manage users (admin) | `/api/auth/users/` |
| Assets CRUD | `/api/assets/` |
| Incidents CRUD | `/api/incidents/` |
| Incident comment | `POST /api/incidents/{id}/add_comment/` |
| Incident assign | `POST /api/incidents/{id}/assign/` |
| Incident approve | `POST /api/incidents/{id}/approve/` |
| Vulnerabilities CRUD | `/api/vulnerabilities/` |
| Add remediation step | `POST /api/vulnerabilities/{id}/add_step/` |
| Complete remediation step | `POST /api/vulnerabilities/{id}/steps/{step_id}/complete/` |
| Dashboard summary | `GET /api/reports/summary/` |
| Charts | `GET /api/reports/incidents-by-severity/`, `/incidents-by-status/`, `/vulnerabilities-by-severity/`, `/vulnerabilities-by-asset/` |

All list endpoints support `?search=`, `?ordering=`, and field filters (e.g. `?severity=HIGH&status=OPEN`), plus pagination (`?page=2`).

## Roles

- **ADMIN** — full access, manages users, approves incidents.
- **ANALYST** — creates/updates incidents & vulnerabilities.
- **VIEWER** — read-only.

## Notes / things to harden before production

- SQLite is used for simplicity; swap to Postgres via the commented block in `config/settings.py`.
- `RegisterSerializer` currently lets a new user pick their own `role` (including ADMIN) for demo convenience — restrict this in production (e.g. force `VIEWER` on self-registration, and have an admin promote users via `/api/auth/users/`).
- `CORS_ALLOWED_ORIGINS` only allows `localhost:5173` — add your deployed frontend origin.
- `SECRET_KEY` must be replaced and kept out of version control.
