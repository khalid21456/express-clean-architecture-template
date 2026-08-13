# good-express

An Express + TypeScript API that borrows the layered, opinionated architecture of frameworks like NestJS — modules, dependency injection, DTOs/validation, a repository layer, and centralized error handling — on top of a framework (Express) that otherwise gives you none of that by default.

## Why

Express is unopinionated: it doesn't tell you how to structure controllers, validate input, access your database, or handle errors consistently. That flexibility is great for small apps and painful for anything that grows. This project imposes a deliberate structure so the codebase stays testable, swappable, and consistent as features are added — each concern lives in its own layer with a single responsibility.

## Architecture

Requests flow through a fixed set of layers, each with one job:

```
Route → Middleware (validation) → Controller → Service → Repository → Prisma/DB
                                        ↓            ↓
                                   next(err) → Error middleware
```

| Layer | Responsibility | Example |
|---|---|---|
| **Route** | Wires an HTTP method + path to a controller, through middleware | [user.route.ts](src/modules/users/routes/user.route.ts) |
| **Middleware** | Cross-cutting concerns: validation, error translation | [validation.middleware.ts](src/middlewares/validation.middleware.ts), [error.middleware.ts](src/middlewares/error.middleware.ts) |
| **Controller** | Adapts HTTP (req/res) to application calls. No business logic. | [user.controller.ts](src/modules/users/controllers/user.controller.ts) |
| **Service** | Business logic and orchestration. Framework-agnostic. | [user.service.ts](src/modules/users/services/user.service.ts) |
| **Repository** | Data access only, behind an interface. Only layer that knows Prisma. | [user.repository.ts](src/modules/users/repositories/user.repository.ts) |
| **Schema/DTO** | Shape and validation rules for data crossing a boundary | [user.schema.ts](src/modules/users/schema/user.schema.ts) |

### Design patterns in play

- **Dependency Injection (constructor injection).** Every class declares what it needs in its constructor instead of constructing its own dependencies (`new PrismaClient()`, `new UserRepository()`, etc. never appear inside a service or controller). This makes every layer unit-testable in isolation with fakes/mocks, and means swapping an implementation (e.g. a different `IUserRepository`) never touches the classes that depend on it.
- **Composition root.** All wiring happens in one place: [di/container.ts](src/di/container.ts). It's the only file that instantiates `PrismaClient`, `UserRepository`, `UserService`, and `UserController`, and hands the finished graph to the routes. Nothing else in the app calls `new` on these.
- **Repository pattern.** [UserRepository](src/modules/users/repositories/user.repository.ts) hides Prisma behind an `IUserRepository` interface. Services depend on the interface, not on Prisma directly — the ORM/driver could be swapped without touching business logic.
- **Layered/onion architecture.** Dependencies point inward: routes depend on controllers, controllers depend on services, services depend on repository interfaces. A repository never calls a service; a service never touches `req`/`res`.
- **DTO + schema validation.** [Zod](https://zod.dev) schemas (`user.schema.ts`) define both the runtime validation rules and the static TypeScript type (`z.infer`) for data entering the system, so the shape checked at runtime and the type checked at compile time can't drift apart.
- **Centralized error handling.** Domain errors are typed exceptions ([`AppError`, `ConflictError`, `ValidationError`](src/common/errors/errors.ts)) thrown from services/middleware and caught by one Express error-handling middleware ([error.middleware.ts](src/middlewares/error.middleware.ts)), instead of each controller building its own try/catch response logic.
- **Module-per-feature.** Each domain feature (currently `users`) is a self-contained module with its own routes, controller, service, repository, schema, and DTOs — mirroring Nest's `@Module()` boundaries, so features can be added, removed, or extracted without hunting across the codebase.

## Project structure

```
src/
  common/
    errors/            # Shared AppError hierarchy
  di/
    container.ts        # Composition root: builds and wires every dependency
  middlewares/
    validation.middleware.ts   # Generic Zod-based request validator
    error.middleware.ts        # Converts thrown errors into HTTP responses
  modules/
    users/
      routes/            # Express Router — maps HTTP → controller
      controllers/        # HTTP adapter — no business logic
      services/           # Business logic
      repositories/        # Data access, behind IUserRepository
      schema/              # Zod schema + inferred DTO type
      dto/                 # Explicit DTO interfaces
  server.ts              # App bootstrap: middleware, routers, listen
prisma/
  schema.prisma          # Data model (Prisma + PostgreSQL)
```

Adding a new feature means adding a new folder under `modules/`, wiring it once in `di/container.ts`, and mounting its router in `server.ts` — every other module stays untouched.

## Tech stack

- **Express 5** — HTTP layer
- **TypeScript** — static typing across all layers
- **Prisma 7** (`@prisma/client` + `@prisma/adapter-pg`) — type-safe DB access via an explicit driver adapter over PostgreSQL
- **Zod** — schema validation and static type inference for DTOs
- **bcryptjs** — password hashing

## Getting started

```bash
npm install
```

Create a `.env` file with your database connection string:

```
DATABASE_URL="postgresql://user:password@localhost:5432/dbname?schema=public"
```

Apply the schema and generate the Prisma client:

```bash
npx prisma migrate dev
npx prisma generate
```

Run the dev server:

```bash
npm run dev
```

Build and run for production:

```bash
npm run build
npm start
```

## API

| Method | Path | Body | Description |
|---|---|---|---|
| POST | `/users/register` | `{ email, password, name?, role }` | Registers a new user (password is hashed; fails with 409 if the email is already taken) |

## Conventions for new modules

1. Define the Zod schema and inferred DTO type first (`schema/`).
2. Define the repository interface + implementation behind it (`repositories/`) — no business logic here, only data access.
3. Implement business logic in a service that depends on the repository **interface** (`services/`).
4. Implement a thin controller that calls the service and forwards errors via `next(err)` (`controllers/`).
5. Wire the new classes together in `di/container.ts`.
6. Expose the controller through a router (`routes/`), applying `validate(schema)` for any endpoint that accepts a body.
7. Throw a typed error (extend `AppError`) for any expected failure case instead of returning ad-hoc error shapes — the central error middleware takes care of the response.
