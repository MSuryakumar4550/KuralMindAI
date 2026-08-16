# KuralMind Spring API

This module introduces optional accounts without changing the public AI flow:

- Public: `GET /api/wisdom`, `POST /api/chat`, and `POST /api/speech/transcribe`
- Account: `POST /api/auth/register`, `POST /api/auth/login`
- Identity required: `GET /api/auth/me` and all `/api/me/**` personalization routes

Set `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, and a strong Base64 `JWT_SECRET` (at least 32 bytes) before deployment, then run:

```powershell
cd backend
mvn spring-boot:run
```

The frontend expects the service at `http://localhost:8082`. Flyway creates and migrates the MySQL tables on startup. Guest requests to wisdom/chat are limited to 30 per IP per minute by default; use a shared gateway/Redis policy when scaling beyond one API instance.
