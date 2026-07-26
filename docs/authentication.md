# Autenticación y autorización

## Decisiones

- `auth` es propietario exclusivo de las colecciones de identidad y se comunica con el gateway por TCP (`8878`).
- MongoDB se ejecuta como replica set: el registro es una transacción.
- Los refresh tokens son opacos, se almacenan como SHA-256 y se entregan solo como cookie `HttpOnly`.
- Los access tokens son JWT RS256 de 15 minutos; el gateway valida firma, `iss`, `aud` y expiración.
- Las contraseñas usan Argon2id (19 MiB, time cost 2).

## Flujo

```mermaid
sequenceDiagram
  participant W as Next.js
  participant G as API Gateway
  participant A as Auth TCP
  participant M as MongoDB rs0
  W->>G: POST /api/v1/auth/login
  G->>A: auth.login
  A->>M: valida y crea sesión
  A-->>G: access + refresh opaco
  G-->>W: access + cookie HttpOnly
  W->>G: POST /auth/refresh
  G->>A: rota refresh token
```

## Endpoints

`POST /register`, `/verify-email`, `/resend-verification`, `/login`, `/refresh`, `/forgot-password`, `/reset-password`; `POST /logout`, `/logout-all`; `GET /me`, `/sessions`; `DELETE /sessions/:sessionId`. Todas las rutas se prefijan con `/api/v1/auth`.

## Roles

`PLATFORM_ADMIN`, `ORGANIZATION_ADMIN`, `ESTIMATOR`, `BIM_MODELER`, `REVIEWER` y `VIEWER` son extensibles. Las rutas futuras usan `JwtAuthGuard`, `@RequireRoles` y `@RequirePermissions`; la decisión se toma en backend.

## Desarrollo

```bash
cp .env.example .env
docker compose up -d
npm run start:auth
npm run start:api
```

Mongo debe responder como `rs0`. En producción use TLS, secretos externos, CORS explícito e índices controlados.
