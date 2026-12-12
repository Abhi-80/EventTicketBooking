# Event Ticket Booking System — Design

Date: 2026-12-11
Status: awaiting approval

## 1. Intent

A small, complete full-stack Event Ticket Booking System, built test-first, to be
submitted as a TDD kata assessment. The reviewers will judge it on four things:
a visible Red → Green → Refactor rhythm in the git history, clean and readable
code, a polished React + Tailwind UI, and honest documentation of how AI was
used. The author is a fresher; the project should be small enough to read and
explain end-to-end in an interview, not an enterprise showcase.

## 2. Goals, non-goals, anti-goals

**Goals**
- Every endpoint and business rule in the assessment spec, exactly as named there.
- Backend built strictly test-first; each rule has a failing-test commit before its
  implementation commit.
- A UI that looks deliberate and professional (reference: a dark-green sidebar
  admin dashboard with cream content area and white rounded cards).
- README with setup steps, screenshots, test report, and the mandatory
  "My AI Usage" section; `prompts/` folder with the unedited AI session export.

**Non-goals**
- Payments, email, seat maps, ticket QR codes, pagination, i18n.
- Multi-organisation / multi-tenant anything.
- Admin self-service sign-up (admins are seeded).
- Deployment (optional brownie points; may be added at the very end if time allows).

**Anti-goals** (would make the submission fail even if it runs)
- Code the author cannot explain line by line.
- Commits without the AI co-author trailer, or a `prompts/` folder that is edited
  or summarised.
- A git history that shows implementation before tests.

## 3. Constraints (from the assessment)

- Backend: Node.js/TypeScript with Express. Database: SQLite (file on disk — the
  spec names SQLite as acceptable; only in-memory databases are forbidden).
- Frontend: React, Tailwind, HTML5/CSS3, single-page app.
- Token-based auth (JWT). Admin-only endpoints must be enforced server-side.
- Repository must be fresh; first commit dated after the assessment was received.
- Every AI-assisted commit ends with two blank lines then
  `Co-authored-by: Claude <noreply@anthropic.com>`.

## 4. Approaches considered

| Approach | Trade-off | Decision |
|---|---|---|
| **Express + Prisma + SQLite; Vite + React + Tailwind** | One language everywhere; smallest surface area; every file readable. Prisma gives typed queries and migrations without hand-written SQL. | **Chosen** |
| NestJS + Prisma + Postgres | More "enterprise" structure (modules, DI, decorators), but far more boilerplate to explain, and Postgres adds setup friction for the reviewer. | Dropped |
| Python FastAPI + React | Very clean tests, but two languages, two test frameworks, two mental models in the interview. | Dropped |

## 5. Decisions

### 5.1 Repository layout

```
/
├── backend/            Express + TypeScript API, Prisma, Jest
├── frontend/           Vite + React + TypeScript + Tailwind, Vitest
├── docs/
│   ├── screenshots/    PNGs referenced from README
│   └── superpowers/    this design + implementation plan
├── prompts/            unedited Claude Code session export(s)
└── README.md
```

Two independent `package.json`s (no monorepo tooling). Each has `npm run dev`,
`npm test`, `npm run build`.

### 5.2 Backend stack

- Node 24, TypeScript (strict), Express 5.
- Prisma **6.x** (pinned — v7 changed SQLite setup to need driver adapters; v6 is
  the simpler, well-documented path) with SQLite at `backend/prisma/dev.db`.
- `zod` for request validation, `bcryptjs` for password hashing, `jsonwebtoken`
  for JWT (HS256, 24h expiry), `cors`, `dotenv`.
- Tests: Jest + ts-jest + Supertest, running against a separate SQLite file
  (`DATABASE_URL=file:./test.db`), tables truncated before each test.

### 5.3 Backend structure (thin routes, rules in services)

```
backend/src/
├── app.ts                 builds the Express app (no listen) — importable by tests
├── server.ts              reads env, calls app.listen
├── lib/
│   ├── prisma.ts          single PrismaClient
│   ├── jwt.ts             sign / verify helpers
│   └── errors.ts          AppError (status + code + message) + error handler
├── middleware/
│   ├── auth.ts            requireAuth (attaches req.user), requireAdmin
│   └── validate.ts        zod body/query validation
├── schemas/               zod schemas: auth, event, booking, search
├── services/
│   ├── auth.service.ts    register, login
│   ├── event.service.ts   CRUD, search, addSeats, unique-code rule
│   └── booking.service.ts book, cancel, listMine (all booking rules)
└── routes/
    ├── auth.routes.ts     POST /api/auth/register, /login
    ├── event.routes.ts    /api/events ...  (incl. /:id/book, /:id/add-seats)
    └── booking.routes.ts  /api/bookings/me, /api/bookings/:id/cancel
```

Services contain every business rule and are what the TDD commits target.
Routes only parse, call a service, and send the response.

### 5.4 Data model (Prisma)

```prisma
model User {
  id           String    @id @default(cuid())
  name         String
  email        String    @unique
  passwordHash String
  role         String    @default("USER")      // "USER" | "ADMIN"
  createdAt    DateTime  @default(now())
  bookings     Booking[]
}

model Event {
  id             String    @id @default(cuid())
  code           String    @unique               // e.g. "CONF-2026-01"
  name           String
  venue          String
  category       String                          // concert | conference | sports | theatre
  startsAt       DateTime
  price          Float                           // ticket price, 2 decimals
  seatsAvailable Int
  createdAt      DateTime  @default(now())
  updatedAt      DateTime  @updatedAt
  bookings       Booking[]
}

model Booking {
  id          String   @id @default(cuid())
  userId      String
  eventId     String
  tickets     Int
  totalPrice  Float                               // price at booking time × tickets
  status      String   @default("CONFIRMED")      // CONFIRMED | CANCELLED
  bookedAt    DateTime @default(now())
  cancelledAt DateTime?
  user        User     @relation(fields: [userId], references: [id])
  event       Event    @relation(fields: [eventId], references: [id], onDelete: Cascade)
}
```

Enums are plain strings because SQLite has no native enum in Prisma; zod
enforces the allowed values at the API boundary. Deleting an event cascades to
its bookings (my call — simplest behaviour that keeps the DB consistent; the
README will note that a production system would cancel and notify instead).

### 5.5 API contract

All responses are JSON. Errors use one shape:
`{ "error": { "code": "NOT_ENOUGH_SEATS", "message": "Only 3 seats left" } }`.

| Method | Path | Who | Success |
|---|---|---|---|
| POST | /api/auth/register | public | 201 `{ token, user }` |
| POST | /api/auth/login | public | 200 `{ token, user }` |
| GET | /api/events | any user | 200 `Event[]` — upcoming only (`startsAt > now`), soonest first |
| GET | /api/events/search | any user | 200 `Event[]` — upcoming only, filtered by any of `q` (name), `venue`, `category`, `from`, `to`, `minPrice`, `maxPrice` |
| POST | /api/events | admin | 201 `Event` |
| PUT | /api/events/:id | admin | 200 `Event` |
| DELETE | /api/events/:id | admin | 204 |
| POST | /api/events/:id/book | any user | 201 `Booking` (with event) |
| POST | /api/events/:id/add-seats | admin | 200 `Event` |
| GET | /api/bookings/me | any user | 200 `Booking[]` (with event), newest first |
| POST | /api/bookings/:id/cancel | owner | 200 `Booking` |

`user` in auth responses is `{ id, name, email, role }` — never the hash.
`GET /api/events/search` is declared before `GET /api/events/:id`-style routes so
Express does not treat "search" as an id.

Contract details settled by the builder check (my calls):
- `PUT /api/events/:id` accepts a partial body (any subset of code, name, venue,
  category, startsAt, price). `seatsAvailable` is **not** editable via PUT; the
  only way to change seats is `add-seats`, so a booking can never make the
  count inconsistent with an admin edit.
- `POST /api/events` accepts any `startsAt`, including the past (the spec forbids
  *booking* past events, not recording them). `price` ≥ 0, `seatsAvailable` ≥ 0.
- Search query params: `q` is a case-insensitive substring match on name,
  `venue` likewise on venue, `category` exact, `from`/`to` ISO dates or
  datetimes (inclusive), `minPrice`/`maxPrice` numbers. All optional; with
  none given it behaves like `GET /api/events`.
- There is no admin stats endpoint. The admin page derives its three numbers
  from `GET /api/events` (count of upcoming events, sum of seats available,
  count of sold-out events). Keeps the API exactly as listed in the spec.
- `JWT_SECRET`, `DATABASE_URL`, `PORT`, `CORS_ORIGIN` come from `backend/.env`
  (a committed `.env.example` documents them; tests set their own values).
  Default CORS origin is the Vite dev server, `http://localhost:5173`.

Error codes and statuses:

| Code | Status | When |
|---|---|---|
| VALIDATION_ERROR | 400 | zod rejects body/query (details array included) |
| UNAUTHORIZED | 401 | missing/invalid token, bad login |
| FORBIDDEN | 403 | non-admin on admin route; cancelling someone else's booking |
| NOT_FOUND | 404 | event / booking id unknown |
| EMAIL_TAKEN | 409 | register with existing email |
| DUPLICATE_EVENT_CODE | 409 | create/update with a code another event has |
| NOT_ENOUGH_SEATS | 409 | tickets > seatsAvailable |
| EVENT_STARTED | 409 | book or cancel after `startsAt` |
| ALREADY_CANCELLED | 409 | cancel twice |

### 5.6 Business rules (each gets its own red/green commit pair)

1. Event code is unique; create and update with a used code → 409 DUPLICATE_EVENT_CODE.
   Updating an event with its *own* code is fine.
2. `tickets` must be an integer ≥ 1 (zod) and ≤ seatsAvailable (service). On any
   rejection seatsAvailable is unchanged.
3. Events whose `startsAt` is in the past cannot be booked → 409 EVENT_STARTED.
4. A booking stores userId, eventId, tickets, totalPrice = price-at-booking × tickets
   (rounded to 2 decimals), bookedAt, status CONFIRMED. Admins can book too —
   an admin is a user with extra rights, not a different kind of account.
5. Cancel: only the owner (403 otherwise), only before `startsAt` (409 EVENT_STARTED),
   not twice (409 ALREADY_CANCELLED). On success status → CANCELLED, cancelledAt set,
   tickets returned to seatsAvailable.
6. `add-seats`: `seats` integer ≥ 1; seatsAvailable += seats.
7. Overbooking under concurrency: the seat decrement is a single conditional
   update (`updateMany where id = ? AND seatsAvailable >= tickets`) inside a
   transaction with the booking insert. If it affects 0 rows → NOT_ENOUGH_SEATS.
   A test fires several simultaneous bookings for the last seat and asserts
   exactly one succeeds and seats never go negative.

### 5.7 Auth and roles

- Passwords hashed with bcrypt (cost 10). Register validates name (1–80 chars),
  email, password (min 8).
- JWT payload `{ sub: userId, role }`, sent as `Authorization: Bearer <token>`.
- Public registration always creates role USER. Admins come from
  `npm run seed`, which creates `admin@example.com` / `Admin123!` plus a demo
  user `user@example.com` / `User1234!` and 6 sample upcoming events (one sold
  out) and 1 past event, so the UI has something to show on first run.
  Seed is idempotent (upserts by email/code).

### 5.8 Frontend

- Vite + React 19 + TypeScript, Tailwind v4, React Router, no state library
  (one `AuthContext` holding token + user in localStorage; one `api.ts` fetch
  wrapper that adds the token and unwraps the error shape).
- Tests: Vitest + React Testing Library, only for rules a user can see:
  - Book button disabled when `seatsAvailable === 0` or event has started.
  - Cancel button hidden when booking is cancelled or event has started.
  - Admin navigation only rendered for role ADMIN.

Screens (routes):

| Route | Screen | Notes |
|---|---|---|
| /login, /register | Auth | Centered card, link between the two |
| /events | Events dashboard | Default after login. Search bar + filters (category, venue, date range, price range). Grid of event cards. Each card: category pill, name, venue, date/time, price, seats-left meter, Book button opening a small ticket-count dialog (1 … seatsAvailable). "Sold out" / "Started" states disable the button. |
| /bookings | My bookings | List of bookings with event info, status pill, total paid, Cancel button where allowed. |
| /admin | Admin (ADMIN only) | Three stat cards (upcoming events, seats available, sold-out events — all derived from `GET /api/events`). Table of upcoming events with Edit / Delete / Add seats actions. Slide-over form for create/update. Past events are not listed (out of scope). |

Prices are displayed in Indian rupees (`₹`, `en-IN` formatting) — my call based
on the author's location; a one-line change in `formatPrice()` if wrong.

Layout: fixed left sidebar (brand, nav: Events, My Bookings, Admin; user chip +
Sign out at bottom), content area with page title + subtitle, cards on a pale
background. On small screens the sidebar collapses to a top bar with a menu.

Visual direction (from the reference screenshot; the `frontend-design` skill is
applied when the UI is built):
- Sidebar: deep forest green (≈ `#0f3d33`), light text, active item as a pale
  pill. Content background pale cream-green (≈ `#f6f8f4`). Cards white,
  `rounded-2xl`, hairline border, no heavy shadows.
- Primary action: solid dark-green button; secondary: text links in green.
- Status pills: sold out (red tint), started (grey), confirmed (green), cancelled (grey).
- Type: Inter (via system fallback stack), large bold page titles, muted
  grey subtitles. Numbers in stat cards large and bold.

### 5.9 Process and deliverables

- Commit convention: `test: …` (red, test added and failing), `feat: …` (green),
  `refactor: …`, `chore: …`, `docs: …`. Body says what AI did vs. what was manual.
  Trailer on every commit.
- `backend/npm run test:report` runs Jest with coverage and writes
  `docs/test-report.md` (pass/fail list + coverage table), committed near the end.
- README sections: About, Features, Tech stack, Screenshots, Setup (backend,
  frontend, seed), API reference (short table), Running tests, Test report,
  My AI Usage (tools, how, reflection), Design decisions (incl. cascade delete,
  SQLite choice, concurrency guard).
- `prompts/`: copies of the Claude Code session `.jsonl` file(s) from
  `~/.claude/projects/c--cubastion-sample/`, named `claude-code-session-<n>.jsonl`,
  copied as-is (only local paths/credentials may be redacted). Refreshed as the
  last commit.

## 6. Left to the builder

- Exact Tailwind tokens and component polish (follow the visual direction above).
- Jest/Vitest config details, test DB reset helper, seed script shape.
- Whether to show a toast or inline message after booking/cancel (inline is fine).
- Mobile menu implementation.
