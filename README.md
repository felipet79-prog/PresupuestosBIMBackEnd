# Budget Platform

Base NestJS en modo monorepo para una aplicación de presupuestos basada en microservicios.

La guía de identidad está en [docs/authentication.md](docs/authentication.md).

## Servicios

- `api`: gateway HTTP, puerto `3001`.
- `budget`: microservicio TCP, puerto `8877`.

## Ejecutar

```bash
npm install
npm run start:api
npm run start:budget
```

Comprueba el gateway en `GET /health` y la comunicación entre servicios en
`GET /health/budget` (con ambos procesos iniciados).
