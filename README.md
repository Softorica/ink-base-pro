# InkBase Pro

InkBase Pro is a US-first tattoo studio management SaaS. This repository contains the Jampack Classic Next.js frontend and the Phase 2 Django identity/tenancy backend.

## Stack

Frontend:

- Next.js 15.5.7
- React 19
- JavaScript / JSX
- Bootstrap 5.3.8 and react-bootstrap
- Jampack SCSS and DM Sans

Backend:

- Python 3.13
- Django 5.2 LTS
- Django REST Framework
- PostgreSQL, Redis, Celery
- Argon2id, django-otp, django-axes, qrcode 8.2
- drf-spectacular OpenAPI

## Frontend

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The Next.js app rewrites `/api/v1/*` to the Django origin in `DJANGO_API_ORIGIN` (default `http://127.0.0.1:8000`).

## Backend

Local services:

```bash
docker compose -f backend/docker-compose.yml up -d
```

This starts PostgreSQL on host port `55432`, Redis on `6379`, and Mailpit on `8025`. Port `55432` avoids the Windows reserved range that can block `5433`.

```bash
cd backend
copy .env.example .env
py -3.13 -m venv .venv
.venv\Scripts\python -m pip install -r requirements/local.txt
.venv\Scripts\python manage.py migrate
.venv\Scripts\python manage.py prepare_rls_role
.venv\Scripts\python manage.py runserver 127.0.0.1:8000
```

`prepare_rls_role` creates the non-superuser `inkbase_app` role used to enforce PostgreSQL RLS, including audit-event isolation. Local Django still connects as the `inkbase` superuser, which bypasses RLS. Production must connect as a non-bypass role such as `inkbase_app`.

OpenAPI docs: [http://127.0.0.1:8000/api/v1/docs/](http://127.0.0.1:8000/api/v1/docs/)

Mailpit inbox: [http://127.0.0.1:8025](http://127.0.0.1:8025)

Tests:

```bash
.venv\Scripts\python -m pytest
```

Local settings send verification and reset mail inline. For a non-eager deployment, start a Celery worker:

```bash
.venv\Scripts\celery -A config worker -l info
```

## Phase status

Phase 1 delivered branding, marketing pages, auth UI foundations, studio navigation, and dashboard IA.

Phase 2 adds real registration, email verification, cookie sessions, password reset, MFA foundation, organizations, branches, and tenant isolation. Onboarding, bookings, finance, inventory, and live OAuth remain later phases.

Create the first Super Admin from `backend/`:

```bash
.venv\Scripts\python manage.py create_super_admin
```

The command asks for the email and password and does not print the password. Sign in at [http://localhost:3000/auth/super-admin](http://localhost:3000/auth/super-admin). Django `createsuperuser` does not grant InkBase Super Admin access.

Super Admin MFA is mandatory. `qrcode==8.2` is installed with the backend requirements and is used only to render the enrollment QR code. If the Super Admin is not enrolled, password sign-in opens `/auth/super-admin/mfa`. Platform APIs stay forbidden until a valid authenticator code confirms enrollment. Recovery codes are shown once on that screen and are not stored in git or printed by the seed command. Later sign-in uses `/auth/mfa`; either a current authenticator code or one unused recovery code completes the session, and a used recovery code cannot be reused. `seed_demo_users` does not enroll MFA and does not reset an existing authenticator secret. There is no self-service MFA reset. If the authenticator and every recovery code are lost, an operator must rotate that secret outside the application and must not commit it.

Create the five local demo accounts from `backend/`:

```bash
.venv\Scripts\python manage.py seed_demo_users
```

The seed command is development-only. It refuses to run when `DEBUG` is False unless `--allow-demo-seed` is passed, and it never prints passwords.

Google and Microsoft sign-in stay disabled until real application credentials exist.

GitHub `main` currently deploys the Next.js frontend to Netlify. Django, PostgreSQL, Redis, and Celery need a separate host before production authentication can run on the public site.

## Product documentation

Approved v4 documents live in `docs/product/`. Phase 2 notes live in `docs/phase-2/`.
