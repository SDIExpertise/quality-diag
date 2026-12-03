# Quality'Diag — Monorepo

Refonte complète du site qualitydiag.fr — diagnostic immobilier en Seine-et-Marne.

## Stack

| Couche | Technologie |
|--------|------------|
| Frontend | Next.js 15 App Router + TypeScript + Tailwind v4 |
| Admin | Angular 18 standalone + routing + SCSS |
| API | Java 21 + Spring Boot 3.4 + Spring Security + JPA |
| BDD | PostgreSQL 16 (migrations Flyway) |
| Stockage | MinIO (S3-compatible) |
| Auth | JWT (jjwt 0.12) |
| Doc API | SpringDoc OpenAPI / Swagger UI |

## Prérequis

- Node 20+
- pnpm 12+
- Java 21
- Maven 3.9+
- Docker 24+

## Démarrage rapide

### 1. Démarrer la stack locale (Docker)

```bash
docker compose -f infra/docker-compose.yml up -d
```

Services disponibles :
- PostgreSQL : `localhost:5432`
- Adminer : http://localhost:8081
- MailHog : http://localhost:8025
- MinIO console : http://localhost:9001

### 2. Installer les dépendances JS

```bash
pnpm install
```

### 3. Lancer le frontend (web + admin)

```bash
pnpm dev
```

- Web (Next.js) : http://localhost:3000
- Admin (Angular) : http://localhost:4200

### 4. Lancer l'API Java

```bash
cd apps/api && mvn spring-boot:run
```

API disponible sur http://localhost:8080  
Swagger UI : http://localhost:8080/swagger-ui.html

## Structure

```
apps/
  web/      — Next.js 15 (site public)
  admin/    — Angular 18 (back-office)
  api/      — Spring Boot 3 (REST API)
packages/
  ui/       — Design system partagé
  types/    — Types TypeScript partagés
infra/
  docker-compose.yml
legacy/     — Ancien site PHP + dump SQL
```

## Phases de migration

- **Phase 0** (actuelle) — Scaffolding monorepo
- **Phase 1** — ETL MySQL → PostgreSQL + modèle de données
- **Phase 2** — API REST (auth, devis, rapports)
- **Phase 3** — Frontend web public
- **Phase 4** — Back-office admin Angular
