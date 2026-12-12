# Event Ticket Booking System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task (the author asked for no subagents). Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A small full-stack event ticket booking app (JWT auth, admin-managed events, bookings with strict seat rules) built test-first with a visible red/green commit history.

**Architecture:** Express 5 API with thin routes and three service files holding every business rule, Prisma 6 over a SQLite file, Jest + Supertest tests hitting the real app. Vite + React + Tailwind SPA with four screens in a dark-green sidebar dashboard style, a handful of Vitest tests for user-visible rules.

**Tech Stack:** Node 24, TypeScript, Express 5, Prisma 6, SQLite, zod, bcryptjs, jsonwebtoken, Jest, ts-jest, Supertest, tsx; React 19, React Router 7, Tailwind 4, Vitest, Testing Library.

**Spec:** `docs/superpowers/specs/2026-12-11-event-ticket-booking-design.md` (brief: `docs/assessment-brief.md`)

## Global Constraints

- Every commit message ends with two blank lines then `Co-authored-by: Claude <noreply@anthropic.com>`. Body says what AI did vs. what was manual.
- Red before green: for each rule, commit the failing test (`test: …`) before the implementation (`feat: …`). Refactors are their own `refactor: …` commits.
- Repo stays local: never add a remote, never push.
- Prisma pinned to 6.x (`prisma@6`, `@prisma/client@6`). SQLite URL carries `?connection_limit=1`.
- Error shape everywhere: `{ "error": { "code", "message", "details"? } }` with the codes/statuses in spec §5.5.
- Auth responses never include `passwordHash`.
- Prices displayed in `₹` with `en-IN` formatting; totals rounded to 2 decimals.
- Admin accounts only from the seed; public registration always creates `USER`.

## Review Focus

1. Email case: registering `Ann@Example.com` then logging in as `ann@example.com` must succeed — normalise to lowercase (test in Task 2).
2. `{"tickets": "2"}` (a string) must be rejected with 400, not coerced (test in Task 5).
3. `startsAt: "not a date"` on event create must be 400, not a 500 from Prisma (test in Task 3).
4. Search with `from` later than `to` returns `200 []`, and an unparseable `from` returns 400 (test in Task 4).
5. `Authorization: Bearer garbage` and `Authorization: Bearer` with no token must be 401, never 500 (test in Task 3).

---

### Task 1: Backend scaffold, Prisma schema, test harness

**Files:**
- Create: `.gitignore`, `.gitattributes` (root)
- Create: `backend/package.json`, `backend/tsconfig.json`, `backend/jest.config.js`, `backend/.env.example`, `backend/.env`
- Create: `backend/prisma/schema.prisma`
- Create: `backend/src/app.ts`, `backend/src/server.ts`, `backend/src/lib/prisma.ts`, `backend/src/lib/errors.ts`
- Create: `backend/tests/test-env.ts`, `backend/tests/env.ts`, `backend/tests/global-setup.ts`, `backend/tests/helpers/db.ts`
- Test: `backend/tests/health.test.ts`

**Interfaces:**
- Produces: `app` (default export of `src/app.ts`, an Express app without `listen`); `prisma` (`src/lib/prisma.ts`); `class AppError extends Error { constructor(status: number, code: string, message: string, details?: unknown) }` and `errorHandler` (Express error middleware) in `src/lib/errors.ts`; `resetDb(): Promise<void>` in `tests/helpers/db.ts` deleting bookings, events, users in that order.

- [ ] **Step 1: Root housekeeping**

`.gitignore`: `node_modules/`, `dist/`, `*.db`, `*.db-journal`, `.env`, `coverage/`. `.gitattributes`: `* text=auto eol=lf`.

- [ ] **Step 2: Init backend and install**

```powershell
cd backend; npm init -y
npm i express@5 @prisma/client@6 zod bcryptjs jsonwebtoken cors dotenv
npm i -D typescript tsx prisma@6 jest ts-jest @types/jest supertest @types/supertest @types/express@5 @types/jsonwebtoken @types/cors @types/node
```

`package.json` scripts: `dev: tsx watch src/server.ts`, `build: tsc`, `start: node dist/server.js`, `test: jest --runInBand`, `test:report: jest --runInBand --coverage --verbose`, `seed: tsx prisma/seed.ts`, `db:migrate: prisma migrate dev`. Add `"prisma": { "seed": "tsx prisma/seed.ts" }`.

`tsconfig.json`: `target ES2022`, `module commonjs`, `strict true`, `esModuleInterop true`, `outDir dist`, `rootDir src`, `include ["src"]`.

- [ ] **Step 3: Prisma schema and first migration**

`schema.prisma`: datasource sqlite with `url = env("DATABASE_URL")`, generator `prisma-client-js`, the three models exactly as spec §5.4. `.env.example` and `.env`: `DATABASE_URL="file:./dev.db?connection_limit=1"`, `JWT_SECRET="change-me"`, `PORT=4000`, `CORS_ORIGIN="http://localhost:5173"`.

Run: `npx prisma migrate dev --name init` → creates `prisma/migrations/…_init` and `prisma/dev.db`. Commit the migration folder, not the db.

- [ ] **Step 4: Jest harness**

`jest.config.js`: `preset: 'ts-jest'`, `testEnvironment: 'node'`, `roots: ['<rootDir>/tests']`, `setupFiles: ['<rootDir>/tests/env.ts']`, `globalSetup: '<rootDir>/tests/global-setup.ts'`, `collectCoverageFrom: ['src/**/*.ts', '!src/server.ts']`.

`tests/test-env.ts`: `export const TEST_DB_FILE = 'file:./test.db'`. `tests/env.ts`: sets `process.env.DATABASE_URL = TEST_DB_FILE + '?connection_limit=1'`, `JWT_SECRET = 'test-secret'`. `tests/global-setup.ts`: default-exports an async function that runs `npx prisma db push --force-reset --skip-generate` via `execSync` with `env: { ...process.env, DATABASE_URL: TEST_DB_FILE }`, `stdio: 'inherit'`.

- [ ] **Step 5: Write the failing health test**

```ts
// tests/health.test.ts
import request from 'supertest';
import app from '../src/app';
test('GET /api/health returns ok', async () => {
  const res = await request(app).get('/api/health');
  expect(res.status).toBe(200);
  expect(res.body).toEqual({ status: 'ok' });
});
test('unknown route returns the standard error shape', async () => {
  const res = await request(app).get('/api/nope');
  expect(res.status).toBe(404);
  expect(res.body.error.code).toBe('NOT_FOUND');
});
```

- [ ] **Step 6: Run, confirm it fails** — `npm test` → FAIL, cannot find `../src/app`. Commit `test: add health check and error-shape tests for the API skeleton`.

- [ ] **Step 7: Implement `src/app.ts`, `src/lib/errors.ts`, `src/lib/prisma.ts`, `src/server.ts`**

`app.ts`: `express.json()`, `cors({ origin: process.env.CORS_ORIGIN })`, `GET /api/health`, a final 404 handler throwing `new AppError(404, 'NOT_FOUND', 'Route not found')`, then `errorHandler`. `errorHandler(err, req, res, next)`: `AppError` → its status and `{ error: { code, message, details } }`; anything else → log and 500 `INTERNAL_ERROR`. `server.ts`: `dotenv/config`, `app.listen(Number(process.env.PORT ?? 4000))`.

- [ ] **Step 8: Run, confirm pass** — `npm test` → 2 passed. Commit `feat: bootstrap Express app with error handling, Prisma schema and Jest harness`.

---

### Task 2: Auth — register and login

**Files:**
- Create: `backend/src/lib/jwt.ts`, `backend/src/schemas/auth.schema.ts`, `backend/src/services/auth.service.ts`, `backend/src/routes/auth.routes.ts`, `backend/src/middleware/validate.ts`, `backend/src/middleware/auth.ts`, `backend/src/types/express.d.ts`
- Modify: `backend/src/app.ts` (mount `/api/auth`)
- Create: `backend/tests/helpers/auth.ts`
- Test: `backend/tests/auth.test.ts`

**Interfaces:**
- Consumes: `app`, `prisma`, `AppError`, `resetDb`.
- Produces: `signToken(user: { id: string; role: string }): string` and `verifyToken(token: string): { sub: string; role: string }` (`lib/jwt.ts`); `type PublicUser = { id; name; email; role }` and `toPublicUser(user)`; `authService.register(input: RegisterInput): Promise<{ token: string; user: PublicUser }>`, `authService.login(input: LoginInput)` same return; `validateBody(schema)` (replaces `req.body` with parsed value) and `validateQuery(schema)` (stores parsed value in `res.locals.query`, because Express 5 `req.query` is read-only); `requireAuth` (sets `req.user = { id, role }`, else 401 `UNAUTHORIZED`) and `requireAdmin` (403 `FORBIDDEN` unless role `ADMIN`); test helper `createUser(role?: 'USER' | 'ADMIN', overrides?): Promise<{ user; token }>` that inserts via prisma (bcrypt hash of `Password1!`) and signs a token, plus `auth(token) => ({ Authorization: \`Bearer ${token}\` })`.

- [ ] **Step 1: Write the failing tests** (`beforeEach(resetDb)` in every test file from here on)

```ts
describe('POST /api/auth/register', () => {
  it('creates a USER and returns a token without the password hash', ...)   // 201; body.user matches {id, name:'Ann', email:'ann@example.com', role:'USER'}; body.token is a string; body.user.passwordHash undefined
  it('lowercases the email', ...)                                           // register 'Ann@Example.com' → user.email 'ann@example.com'
  it('rejects a duplicate email with 409 EMAIL_TAKEN', ...)
  it('rejects a short password with 400 VALIDATION_ERROR', ...)             // password 'short'
  it('ignores a role in the body (always USER)', ...)                        // send role:'ADMIN' → user.role 'USER'
});
describe('POST /api/auth/login', () => {
  it('returns a token for valid credentials', ...)                          // 200, user.email, token
  it('accepts a differently-cased email', ...)                              // register lower, login 'ANN@EXAMPLE.COM' → 200
  it('rejects a wrong password with 401 UNAUTHORIZED', ...)
  it('rejects an unknown email with 401 UNAUTHORIZED', ...)                 // same code as wrong password: no user enumeration
});
```

- [ ] **Step 2: Run, confirm fail** — `npm test tests/auth.test.ts` → FAIL (404s). Commit `test: specify register and login behaviour`.

- [ ] **Step 3: Implement** — zod schemas (`name` 1–80, `email` → `.email().toLowerCase()`, `password` min 8; login: email + password); `jwt.ts` HS256 `expiresIn: '24h'` from `process.env.JWT_SECRET`; `auth.service.ts` with bcrypt cost 10, `EMAIL_TAKEN` 409, `UNAUTHORIZED` 401 for both login failures; `validate.ts` turning `ZodError` into `AppError(400, 'VALIDATION_ERROR', 'Invalid request', issues)`; `auth.ts` middleware; `express.d.ts` augmenting `Express.Request` with `user?: { id: string; role: string }`; routes; mount in `app.ts`.

- [ ] **Step 4: Run, confirm pass** — `npm test` → all green. Commit `feat: implement registration and login with JWT`.

---

### Task 3: Events — admin CRUD and upcoming list

**Files:**
- Create: `backend/src/schemas/event.schema.ts`, `backend/src/services/event.service.ts`, `backend/src/routes/event.routes.ts`
- Modify: `backend/src/app.ts` (mount `/api/events`)
- Create: `backend/tests/helpers/events.ts`
- Test: `backend/tests/events.test.ts`

**Interfaces:**
- Consumes: `requireAuth`, `requireAdmin`, `validateBody`, `createUser`, `auth`.
- Produces: `eventService.listUpcoming(): Promise<Event[]>` (startsAt > now, ascending); `eventService.create(input: CreateEventInput): Promise<Event>`; `eventService.update(id: string, input: UpdateEventInput): Promise<Event>`; `eventService.remove(id: string): Promise<void>`; `eventService.getOrThrow(id): Promise<Event>` (404 `NOT_FOUND`). Test helper `createEvent(overrides?: Partial<Prisma.EventCreateInput>): Promise<Event>` with defaults `code: 'EVT-' + random`, `name 'Sample'`, `venue 'Hall A'`, `category 'concert'`, `startsAt +7 days`, `price 500`, `seatsAvailable 100`; and `futureDate(days)`, `pastDate(days)` helpers.
- Categories: `['concert', 'conference', 'sports', 'theatre']`. CreateEventInput: `code` (trimmed, 1–40), `name` (1–120), `venue` (1–120), `category` (enum), `startsAt` (`z.coerce.date()`), `price` (`number >= 0`), `seatsAvailable` (`int >= 0`). UpdateEventInput: same fields all optional, **no `seatsAvailable`**, at least one key.

- [ ] **Step 1: Write the failing tests**

```ts
describe('POST /api/events', () => {
  it('lets an admin create an event (201, body has id and all fields)', ...)
  it('rejects a non-admin with 403 FORBIDDEN', ...)
  it('rejects a missing token with 401 UNAUTHORIZED', ...)
  it('rejects "Bearer garbage" and a bare "Bearer" with 401', ...)
  it('rejects an invalid startsAt with 400 VALIDATION_ERROR', ...)        // 'not a date'
  it('rejects a bad category with 400', ...)                             // 'circus'
  it('rejects a duplicate code with 409 DUPLICATE_EVENT_CODE', ...)
});
describe('GET /api/events', () => {
  it('returns only upcoming events, soonest first', ...)                 // create +10d, +2d, -1d → ids [2d, 10d]
  it('requires auth', ...)                                               // 401
});
describe('PUT /api/events/:id', () => {
  it('updates a subset of fields and keeps the rest', ...)               // {name:'New'} → venue unchanged
  it('allows keeping its own code', ...)                                 // {code: same} → 200
  it('rejects another event\'s code with 409 DUPLICATE_EVENT_CODE', ...)
  it('does not change seatsAvailable even if sent', ...)                 // {seatsAvailable: 1} → still 100
  it('returns 404 NOT_FOUND for an unknown id', ...)
  it('rejects a non-admin with 403', ...)
});
describe('DELETE /api/events/:id', () => {
  it('deletes and returns 204; a second delete is 404', ...)
  it('rejects a non-admin with 403', ...)
});
```

- [ ] **Step 2: Run, confirm fail** — commit `test: specify admin event management and the upcoming list`.

- [ ] **Step 3: Implement** — `event.service.ts` checks code uniqueness with `findUnique({ where: { code } })` and compares ids on update; `remove` uses `getOrThrow` then `delete`. Router order: `GET /`, `POST /`, `PUT /:id`, `DELETE /:id`. Prisma unknown-id errors are avoided by `getOrThrow` first.

- [ ] **Step 4: Run, confirm pass** — commit `feat: add admin event CRUD with unique event codes and upcoming list`.

---

### Task 4: Event search

**Files:**
- Modify: `backend/src/schemas/event.schema.ts` (`searchQuerySchema`), `backend/src/services/event.service.ts` (`search`), `backend/src/routes/event.routes.ts` (`GET /search` declared before any `/:id` route)
- Test: `backend/tests/events.search.test.ts`

**Interfaces:**
- Produces: `eventService.search(filters: SearchFilters): Promise<Event[]>` where `SearchFilters = { q?: string; venue?: string; category?: Category; from?: Date; to?: Date; minPrice?: number; maxPrice?: number }`. Results are upcoming only, ascending by `startsAt`. SQLite `contains` is case-insensitive for ASCII by default; rely on that.

- [ ] **Step 1: Write the failing tests** (seed four events in `beforeEach`: Rock Night / Arena / concert / +3d / 1500 / 50; Tech Summit / Convention Centre / conference / +10d / 3000; Derby / Stadium / sports / +20d / 800; Old Show / Arena / theatre / -2d / 200)

```ts
it('with no filters behaves like the upcoming list', ...)                 // 3 results, Old Show excluded
it('filters by name substring, case-insensitively', ...)                 // q='rock' → [Rock Night]
it('filters by venue', ...)                                              // venue='arena' → [Rock Night] (Old Show is past)
it('filters by category', ...)                                           // category='sports' → [Derby]
it('filters by date range (inclusive)', ...)                             // from=+5d, to=+15d → [Tech Summit]
it('filters by price range', ...)                                        // minPrice=1000, maxPrice=2000 → [Rock Night]
it('combines filters', ...)                                              // category='concert', maxPrice=1000 → []
it('returns an empty list when from is after to', ...)                   // 200 []
it('rejects an unparseable date with 400 VALIDATION_ERROR', ...)         // from='yesterday'
it('rejects a bad category with 400', ...)
```

- [ ] **Step 2: Run, confirm fail** — commit `test: specify event search filters`.

- [ ] **Step 3: Implement** — `searchQuerySchema` with `z.coerce.date().optional()` and `z.coerce.number().optional()`; `search` builds a Prisma `where` with `AND` of `startsAt > now` plus each present filter. Route uses `validateQuery` and reads `res.locals.query`.

- [ ] **Step 4: Run, confirm pass** — commit `feat: add event search by name, venue, category, date and price`.

---

### Task 5: Booking tickets and listing my bookings

**Files:**
- Create: `backend/src/schemas/booking.schema.ts`, `backend/src/services/booking.service.ts`, `backend/src/routes/booking.routes.ts`
- Modify: `backend/src/routes/event.routes.ts` (`POST /:id/book`), `backend/src/app.ts` (mount `/api/bookings`)
- Test: `backend/tests/bookings.test.ts`

**Interfaces:**
- Produces: `bookingService.book(userId: string, eventId: string, tickets: number): Promise<BookingWithEvent>` (`BookingWithEvent = Prisma.BookingGetPayload<{ include: { event: true } }>`); `bookingService.listMine(userId: string): Promise<BookingWithEvent[]>` newest first. `bookSchema = { tickets: z.number().int().min(1) }` (no coercion). `totalPrice = Math.round(event.price * tickets * 100) / 100`.
- In this task `book` may be the straightforward version: load event (404), check `startsAt > now` (409 `EVENT_STARTED`), check `tickets <= seatsAvailable` (409 `NOT_ENOUGH_SEATS`), then update seats and create the booking. Task 7 hardens it.

- [ ] **Step 1: Write the failing tests**

```ts
describe('POST /api/events/:id/book', () => {
  it('books tickets: 201, status CONFIRMED, totalPrice = price × tickets, seats reduced', ...)  // price 500, tickets 2 → totalPrice 1000, seats 98, bookedAt defined, body.event.id
  it('rejects tickets 0 with 400 and leaves seats unchanged', ...)
  it('rejects tickets 1.5 with 400', ...)
  it('rejects a string "2" with 400', ...)
  it('rejects a missing body with 400', ...)
  it('rejects more tickets than seats with 409 NOT_ENOUGH_SEATS, seats unchanged', ...)  // seats 3, tickets 4
  it('allows booking exactly the remaining seats', ...)                                   // seats 3, tickets 3 → seats 0
  it('rejects a past event with 409 EVENT_STARTED', ...)
  it('returns 404 for an unknown event', ...)
  it('requires auth', ...)
});
describe('GET /api/bookings/me', () => {
  it('returns only my bookings, newest first, each with its event', ...)
  it('requires auth', ...)
});
```

- [ ] **Step 2: Run, confirm fail** — commit `test: specify ticket booking rules and my-bookings listing`.

- [ ] **Step 3: Implement** — as described in Interfaces. Routes: `event.routes.ts` adds `POST /:id/book` (`requireAuth`, `validateBody(bookSchema)`); `booking.routes.ts` adds `GET /me`.

- [ ] **Step 4: Run, confirm pass** — commit `feat: book tickets with seat and past-event checks; list my bookings`.

---

### Task 6: Cancel a booking and add seats

**Files:**
- Modify: `backend/src/services/booking.service.ts` (`cancel`), `backend/src/routes/booking.routes.ts` (`POST /:id/cancel`), `backend/src/services/event.service.ts` (`addSeats`), `backend/src/schemas/event.schema.ts` (`addSeatsSchema`), `backend/src/routes/event.routes.ts` (`POST /:id/add-seats`)
- Test: `backend/tests/bookings.cancel.test.ts`, `backend/tests/events.add-seats.test.ts`

**Interfaces:**
- Produces: `bookingService.cancel(userId: string, bookingId: string): Promise<BookingWithEvent>` — 404 unknown; 403 `FORBIDDEN` if `booking.userId !== userId`; 409 `ALREADY_CANCELLED`; 409 `EVENT_STARTED` if `event.startsAt <= now`; else in one `$transaction`: set `status 'CANCELLED'`, `cancelledAt now`, increment `seatsAvailable` by `tickets`. `eventService.addSeats(id: string, seats: number): Promise<Event>`; `addSeatsSchema = { seats: z.number().int().min(1) }`.

- [ ] **Step 1: Write the failing tests**

```ts
// bookings.cancel.test.ts
it('cancels my booking: 200, status CANCELLED, cancelledAt set, seats returned', ...)   // seats 100 → book 2 → 98 → cancel → 100
it('rejects cancelling someone else\'s booking with 403 FORBIDDEN', ...)
it('rejects cancelling twice with 409 ALREADY_CANCELLED and does not double-return seats', ...)
it('rejects cancelling after the event started with 409 EVENT_STARTED', ...)            // book, then prisma.event.update startsAt to -1h, then cancel
it('returns 404 for an unknown booking', ...)
// events.add-seats.test.ts
it('lets an admin add seats (200, seatsAvailable += seats)', ...)                        // 100 + 50 → 150
it('rejects seats 0 and seats "10" with 400', ...)
it('rejects a non-admin with 403', ...)
it('returns 404 for an unknown event', ...)
```

- [ ] **Step 2: Run, confirm fail** — commit `test: specify cancellation rules and adding seats`.

- [ ] **Step 3: Implement.**

- [ ] **Step 4: Run, confirm pass** — commit `feat: cancel bookings with ownership and timing rules; admin can add seats`.

---

### Task 7: Concurrency — the last seat cannot be sold twice

**Files:**
- Modify: `backend/src/services/booking.service.ts` (`book`)
- Test: `backend/tests/bookings.concurrency.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
it('only one of five simultaneous bookings for the last seat succeeds', async () => {
  const event = await createEvent({ seatsAvailable: 1 });
  const users = await Promise.all([1,2,3,4,5].map(() => createUser()));
  const results = await Promise.all(users.map(u =>
    request(app).post(`/api/events/${event.id}/book`).set(auth(u.token)).send({ tickets: 1 })));
  expect(results.filter(r => r.status === 201)).toHaveLength(1);
  expect(results.filter(r => r.status === 409)).toHaveLength(4);
  const fresh = await prisma.event.findUnique({ where: { id: event.id } });
  expect(fresh!.seatsAvailable).toBe(0);
  expect(await prisma.booking.count({ where: { eventId: event.id } })).toBe(1);
});
```

- [ ] **Step 2: Run** — expected FAIL (more than one 201, seats negative). If it unexpectedly passes, still commit the test and say so in the commit body. Commit `test: prove the last seat cannot be sold twice under concurrent requests`.

- [ ] **Step 3: Implement** — inside `prisma.$transaction(async tx => …)`: load event via `tx` (404 / `EVENT_STARTED` checks), then `tx.event.updateMany({ where: { id, seatsAvailable: { gte: tickets } }, data: { seatsAvailable: { decrement: tickets } } })`; if `count === 0` throw `NOT_ENOUGH_SEATS`; then `tx.booking.create({ …, include: { event: true } })`. Remove the earlier read-then-check seat comparison (keep the `EVENT_STARTED` check).

- [ ] **Step 4: Run full suite, confirm pass** — commit `refactor: make the seat decrement atomic so concurrent bookings cannot overbook`.

---

### Task 8: Seed script

**Files:**
- Create: `backend/prisma/seed.ts`

- [ ] **Step 1: Write `seed.ts`** — upsert `admin@example.com` / `Admin123!` (ADMIN, name "Admin") and `user@example.com` / `User1234!` (USER, name "Demo User"); upsert by `code` seven events: six upcoming across all four categories with varied venues/prices (one with `seatsAvailable: 0` — sold out), one past event (`startsAt` −3 days). Log a summary line. Idempotent: running twice changes nothing.

- [ ] **Step 2: Verify** — `npm run seed` twice; `npx prisma studio` not needed — instead run a quick `tsx -e` count or trust the summary log. Commit `chore: add idempotent seed with admin, demo user and sample events`.

---

### Task 9: Frontend scaffold, API client, auth pages, app shell

**Files:**
- Create: `frontend/package.json`, `frontend/vite.config.ts`, `frontend/tsconfig.json`, `frontend/tsconfig.node.json`, `frontend/index.html`, `frontend/src/main.tsx`, `frontend/src/index.css`, `frontend/src/App.tsx`, `frontend/src/vite-env.d.ts`, `frontend/src/test/setup.ts`
- Create: `frontend/src/lib/types.ts`, `frontend/src/lib/api.ts`, `frontend/src/lib/format.ts`, `frontend/src/lib/eventStatus.ts`
- Create: `frontend/src/auth/AuthContext.tsx`, `frontend/src/auth/RequireAuth.tsx`
- Create: `frontend/src/components/AppShell.tsx`, `frontend/src/components/Sidebar.tsx`, `frontend/src/components/Pill.tsx`, `frontend/src/components/Modal.tsx`, `frontend/src/components/Field.tsx`
- Create: `frontend/src/pages/LoginPage.tsx`, `frontend/src/pages/RegisterPage.tsx`
- Test: `frontend/src/lib/format.test.ts`, `frontend/src/lib/eventStatus.test.ts`, `frontend/src/components/Sidebar.test.tsx`

**Interfaces:**
- Produces: `types.ts` — `Role`, `User`, `Category`, `Event` (`startsAt: string`), `Booking` (`status: 'CONFIRMED' | 'CANCELLED'`, `cancelledAt: string | null`, `event: Event`), `ApiError` (`{ code, message, details? }`). `api.ts` — `api.get<T>(path)`, `api.post<T>(path, body?)`, `api.put<T>(path, body)`, `api.del(path)`; prefixes `/api`, adds Bearer from localStorage key `token`, throws `ApiError` on non-2xx, and on 401 (outside `/auth/*`) clears storage and redirects to `/login`. `format.ts` — `formatPrice(n: number): string` (`Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })`), `formatDateTime(iso: string): string` (`en-IN`, e.g. "14 Dec 2026, 7:30 pm"). `eventStatus.ts` — `hasStarted(e: Event, now = new Date()): boolean` (`new Date(e.startsAt) <= now`), `isSoldOut(e: Event): boolean`. `AuthContext` — `useAuth(): { user: User | null; login(email, password); register(name, email, password); logout(); isAdmin: boolean }`. `RequireAuth` (redirect to `/login`) and `RequireAdmin` (redirect to `/events`). `Sidebar({ user, onLogout })` renders nav links Events, My Bookings and, only when `user.role === 'ADMIN'`, Admin.
- Vite dev proxy: `/api` → `http://localhost:4000`.

- [ ] **Step 1: Load the `frontend-design` skill** (Skill tool) before writing any UI. Apply its guidance within the spec §5.8 visual direction: forest-green sidebar `#0f3d33`, cream content `#f6f8f4`, white `rounded-2xl` cards with hairline border, Inter stack.

- [ ] **Step 2: Scaffold by hand** (create-vite prompts interactively; writing the six files is simpler): install

```powershell
cd frontend; npm init -y
npm i react react-dom react-router
npm i -D vite @vitejs/plugin-react typescript @types/react @types/react-dom tailwindcss @tailwindcss/vite vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event
```

scripts: `dev: vite`, `build: tsc -b && vite build`, `preview: vite preview`, `test: vitest run`, `test:report: vitest run --reporter=verbose`. `vite.config.ts` with react + tailwindcss plugins, the proxy, and `test: { environment: 'jsdom', globals: true, setupFiles: './src/test/setup.ts' }`. `index.css`: `@import "tailwindcss";` plus `@theme` tokens for the palette.

- [ ] **Step 3: Write the failing tests**

```ts
// format.test.ts
it('formats rupees with Indian grouping', () => expect(formatPrice(150000)).toBe('₹1,50,000.00'));
// eventStatus.test.ts
it('hasStarted is true at or after startsAt', ...)            // startsAt = now → true; now+1min → false
it('isSoldOut when seatsAvailable is 0', ...)
// Sidebar.test.tsx (render inside MemoryRouter)
it('shows Admin link only for admins', ...)                   // USER → queryByText('Admin') null; ADMIN → present
```

- [ ] **Step 4: Run, confirm fail** — `npm test` → FAIL (modules missing). Commit `test: specify price/date formatting, event status helpers and admin-only navigation`.

- [ ] **Step 5: Implement everything in Files** — `App.tsx` routes: `/login`, `/register`, and under `RequireAuth` + `AppShell`: `/events`, `/bookings`, `/admin` (wrapped in `RequireAdmin`); `/` → `/events`. Pages for events/bookings/admin are placeholders ("coming soon") until Tasks 10–12. Login/Register: centred white card on the cream background, brand mark top-left, inline error text from `ApiError.message`.

- [ ] **Step 6: Run, confirm pass; smoke test** — `npm test` green; `npm run dev` with backend running, register, log in, see the shell. Commit `feat: scaffold React app with auth pages, API client and sidebar shell`.

---

### Task 10: Events page — search, cards, book dialog

**Files:**
- Create: `frontend/src/features/events/EventCard.tsx`, `frontend/src/features/events/BookDialog.tsx`, `frontend/src/features/events/SearchBar.tsx`, `frontend/src/pages/EventsPage.tsx` (replace placeholder)
- Test: `frontend/src/features/events/EventCard.test.tsx`

**Interfaces:**
- `EventCard({ event, onBook }: { event: Event; onBook: (event: Event) => void })` — category pill, name, venue, `formatDateTime`, `formatPrice`, seats-left line with a thin progress bar, Book button: `disabled` with label "Sold out" when `isSoldOut`, "Started" when `hasStarted`, else "Book".
- `BookDialog({ event, onClose, onBooked })` — number input bounded `1 … event.seatsAvailable`, live total via `formatPrice`, Confirm calls `api.post('/events/:id/book', { tickets })`, shows `ApiError.message` inline.
- `SearchBar({ value, onChange })` with `SearchFilters = { q, venue, category, from, to, minPrice, maxPrice }` (strings); `EventsPage` builds the query string, calls `/events/search` (or `/events` when all empty), shows a success banner after booking and refetches.

- [ ] **Step 1: Write the failing tests**

```tsx
it('renders a Book button that is enabled for an upcoming event with seats', ...)
it('disables the button and says "Sold out" when seatsAvailable is 0', ...)
it('disables the button and says "Started" when startsAt is in the past', ...)
it('calls onBook with the event when Book is clicked', ...)
```

- [ ] **Step 2: Run, confirm fail** — commit `test: specify Book button states on the event card`.

- [ ] **Step 3: Implement the four files.**

- [ ] **Step 4: Run, confirm pass; smoke test with the seeded data** (sold-out card disabled, search by category works, booking reduces the seat count). Commit `feat: events dashboard with search, filters and ticket booking dialog`.

---

### Task 11: My Bookings page

**Files:**
- Create: `frontend/src/features/bookings/BookingCard.tsx`, `frontend/src/pages/BookingsPage.tsx` (replace placeholder)
- Test: `frontend/src/features/bookings/BookingCard.test.tsx`

**Interfaces:**
- `BookingCard({ booking, onCancel }: { booking: Booking; onCancel: (b: Booking) => void })` — event name/venue/date, tickets × price = `formatPrice(totalPrice)`, status pill (Confirmed green / Cancelled grey), Cancel button rendered only when `status === 'CONFIRMED' && !hasStarted(booking.event)`. `BookingsPage` loads `/bookings/me`, confirms with `window.confirm`, posts `/bookings/:id/cancel`, refetches, empty state "No bookings yet" with a link to Events.

- [ ] **Step 1: Write the failing tests**

```tsx
it('shows a Cancel button for a confirmed booking on an upcoming event', ...)
it('hides Cancel when the booking is cancelled', ...)
it('hides Cancel when the event has started', ...)
it('shows the total paid formatted in rupees', ...)   // totalPrice 1000 → '₹1,000.00'
```

- [ ] **Step 2: Run, confirm fail** — commit `test: specify when a booking can be cancelled from the UI`.

- [ ] **Step 3: Implement.** - [ ] **Step 4: Run, confirm pass; smoke test** — commit `feat: my bookings page with cancellation`.

---

### Task 12: Admin page

**Files:**
- Create: `frontend/src/components/StatCard.tsx`, `frontend/src/features/admin/EventForm.tsx`, `frontend/src/features/admin/EventsTable.tsx`, `frontend/src/features/admin/AddSeatsDialog.tsx`, `frontend/src/pages/AdminPage.tsx` (replace placeholder)

**Interfaces:**
- `StatCard({ label, value, hint })`. `EventsTable({ events, onEdit, onDelete, onAddSeats })`. `EventForm({ initial?: Event; onSubmit(values: EventFormValues); onClose })` — slide-over panel; fields code, name, venue, category (select), startsAt (`datetime-local`), price, and seatsAvailable **only when creating**; shows `ApiError.message` (so `DUPLICATE_EVENT_CODE` reads clearly). `AddSeatsDialog({ event, onClose, onAdded })`. `AdminPage`: stats from `/events` (upcoming count, sum of seats, sold-out count), "New event" primary button top-right, table, delete with `window.confirm`.
- No unit tests here (pure composition over tested pieces); verified by smoke test.

- [ ] **Step 1: Implement the five files.** - [ ] **Step 2: Smoke test as admin** — create (duplicate code shows the error), edit, add seats, delete; as a normal user `/admin` redirects to `/events`. Commit `feat: admin page to manage events and seats`.

---

### Task 13: Responsive polish and manual verification

**Files:**
- Modify: `frontend/src/components/AppShell.tsx`, `Sidebar.tsx` (mobile top bar + menu toggle under `md:`)

- [ ] **Step 1: Make the shell responsive** — below `md`, sidebar becomes a top bar with a menu button toggling the nav; cards grid `grid-cols-1 sm:grid-cols-2 xl:grid-cols-3`; admin table scrolls horizontally.
- [ ] **Step 2: Walk every flow in the browser** (Playwright MCP tools) at 1280 px and 390 px: register → events → book → bookings → cancel; admin CRUD. Fix anything found; commit each fix separately (`fix: …`).
- [ ] **Step 3: Commit** `feat: responsive layout for small screens`.

---

### Task 14: Deliverables — test report, screenshots, README, prompts

**Files:**
- Create: `docs/test-report.md`, `docs/screenshots/*.png`, `README.md`, `prompts/claude-code-session-1.jsonl` (plus any further sessions)

- [ ] **Step 1: Test report** — run `npm run test:report` in `backend` and `frontend`, capture the verbose output and coverage table into `docs/test-report.md` (one fenced block per app, with date and totals above each). Commit `docs: add test report`.
- [ ] **Step 2: Screenshots** with Playwright MCP (`browser_take_screenshot`) at 1280 px: `login.png`, `events.png`, `book-dialog.png`, `bookings.png`, `admin.png`, `admin-form.png`, `mobile-events.png` (390 px). Commit `docs: add application screenshots`.
- [ ] **Step 3: README.md** — sections exactly: About, Features, Tech stack, Screenshots, Getting started (prerequisites; backend: install, `.env`, `npx prisma migrate dev`, `npm run seed`, `npm run dev`; frontend: install, `npm run dev`; seeded logins), API reference (table from spec §5.5), Business rules, Running the tests, Test report (link), Design decisions (SQLite, cascade delete, atomic seat decrement, PUT without seats, seeded admin), My AI Usage (tools: Claude Code with the Opus/Fable models in VS Code; how: brainstorming and design doc, plan, generating tests from the spec, implementing to make them pass, debugging, README drafting; reflection — written in the author's own voice; author reviews and asks for a draft to edit), Project structure. Commit `docs: write README with setup, API reference and My AI Usage`.
- [ ] **Step 4: Prompts** — copy every `*.jsonl` from `C:\Users\MayankRajPandey\.claude\projects\c--cubastion-sample\` (not the `memory/` folder) into `prompts/` as `claude-code-session-<n>.jsonl`, unedited. Add `prompts/README.md` naming the tool and the export format. Commit `docs: add unedited Claude Code session history`. Repeat this step as the very last commit of every later session.
- [ ] **Step 5: Final check** — `git log --format=%B | Select-String Co-authored-by` count equals commit count; both test suites green; fresh clone-style run of the setup steps from the README.
