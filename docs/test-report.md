# Test report

Generated on 2026-12-11 by running `npm run test:report` in `backend/` and
`frontend/`. Output is pasted as the terminal printed it.

| Suite | Tests | Result | Statement coverage |
|---|---|---|---|
| Backend (Jest + Supertest, real SQLite test database) | 65 | 65 passed | 98.1 % |
| Frontend (Vitest + Testing Library) | 27 | 27 passed | 72.2 % (pages and dialogs are covered by the browser walk-through, not unit tests) |

## Backend

```text
> event-ticket-booking-backend@1.0.0 test:report
> jest --runInBand --coverage --verbose --reporters=default

PASS tests/health.test.ts (12.606 s)
  API skeleton
    √ GET /api/health returns ok (31 ms)
    √ unknown route returns the standard error shape (6 ms)
    √ a malformed JSON body is a 400 in the standard error shape, not a 500 (22 ms)

PASS tests/events.test.ts
  POST /api/events
    √ lets an admin create an event (61 ms)
    √ rejects a non-admin with 403 FORBIDDEN (26 ms)
    √ rejects a missing token with 401 UNAUTHORIZED (23 ms)
    √ rejects a garbage token with 401 (23 ms)
    √ rejects a bare "Bearer" header with 401 (22 ms)
    √ rejects an invalid startsAt with 400 VALIDATION_ERROR (25 ms)
    √ rejects a bad category with 400 (23 ms)
    √ rejects a duplicate code with 409 DUPLICATE_EVENT_CODE (32 ms)
  GET /api/events
    √ returns only upcoming events, soonest first (40 ms)
    √ requires auth (22 ms)
  PUT /api/events/:id
    √ updates a subset of fields and keeps the rest (38 ms)
    √ allows keeping its own code (43 ms)
    √ rejects another event's code with 409 DUPLICATE_EVENT_CODE (39 ms)
    √ does not change seatsAvailable even if sent (39 ms)
    √ returns 404 NOT_FOUND for an unknown id (27 ms)
    √ rejects a non-admin with 403 (28 ms)
  DELETE /api/events/:id
    √ deletes and returns 204; a second delete is 404 (37 ms)
    √ rejects a non-admin with 403 (23 ms)

PASS tests/bookings.test.ts
  POST /api/events/:id/book
    √ books tickets: 201, CONFIRMED, totalPrice = price x tickets, seats reduced (65 ms)
    √ rejects tickets 0 with 400 and leaves seats unchanged (25 ms)
    √ rejects tickets 1.5 with 400 (21 ms)
    √ rejects a string "2" with 400 (24 ms)
    √ rejects a missing body with 400 (24 ms)
    √ rejects more tickets than seats with 409 NOT_ENOUGH_SEATS, seats unchanged (37 ms)
    √ allows booking exactly the remaining seats (32 ms)
    √ rejects a past event with 409 EVENT_STARTED (26 ms)
    √ returns 404 for an unknown event (19 ms)
    √ requires auth (23 ms)
  GET /api/bookings/me
    √ returns only my bookings, newest first, each with its event (44 ms)
    √ requires auth (22 ms)

PASS tests/events.search.test.ts
  GET /api/events/search
    √ with no filters behaves like the upcoming list (46 ms)
    √ filters by name substring, case-insensitively (36 ms)
    √ filters by venue (35 ms)
    √ filters by category (33 ms)
    √ filters by date range (inclusive) (38 ms)
    √ filters by price range (45 ms)
    √ combines filters (34 ms)
    √ returns an empty list when from is after to (33 ms)
    √ rejects an unparseable date with 400 VALIDATION_ERROR (32 ms)
    √ rejects a bad category with 400 (32 ms)
    √ requires auth (32 ms)

PASS tests/auth.test.ts
  POST /api/auth/register
    √ creates a USER and returns a token without the password hash (105 ms)
    √ lowercases the email (86 ms)
    √ rejects a duplicate email with 409 EMAIL_TAKEN (113 ms)
    √ rejects a short password with 400 VALIDATION_ERROR (11 ms)
    √ ignores a role in the body (always USER) (84 ms)
  POST /api/auth/login
    √ returns a token for valid credentials (160 ms)
    √ accepts a differently-cased email (160 ms)
    √ rejects a wrong password with 401 UNAUTHORIZED (161 ms)
    √ rejects an unknown email with the same 401 (no account enumeration) (93 ms)

PASS tests/bookings.cancel.test.ts
  POST /api/bookings/:id/cancel
    √ cancels my booking: 200, CANCELLED, cancelledAt set, seats returned (72 ms)
    √ rejects cancelling someone else's booking with 403 FORBIDDEN (53 ms)
    √ rejects cancelling twice with 409 ALREADY_CANCELLED and does not double-return seats (51 ms)
    √ rejects cancelling after the event started with 409 EVENT_STARTED (45 ms)
    √ returns 404 for an unknown booking (29 ms)
    √ requires auth (35 ms)

PASS tests/events.add-seats.test.ts
  POST /api/events/:id/add-seats
    √ lets an admin add seats (200, seatsAvailable += seats) (61 ms)
    √ rejects seats 0 with 400 (35 ms)
    √ rejects a string "10" with 400 (31 ms)
    √ rejects a non-admin with 403 (29 ms)
    √ returns 404 for an unknown event (27 ms)

PASS tests/bookings.concurrency.test.ts
  booking under concurrent requests
    √ only one of five simultaneous bookings for the last seat succeeds (85 ms)

---------------------|---------|----------|---------|---------|-------------------
File                 | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
---------------------|---------|----------|---------|---------|-------------------
All files            |   98.07 |    93.05 |     100 |   98.49 |                   
 src                 |     100 |       50 |     100 |     100 |                   
  app.ts             |     100 |       50 |     100 |     100 | 14                
 src/lib             |   87.09 |    76.92 |     100 |   89.65 |                   
  errors.ts          |    87.5 |    83.33 |     100 |   86.66 | 35-36             
  jwt.ts             |   84.61 |    71.42 |     100 |   91.66 | 25                
  prisma.ts          |     100 |      100 |     100 |     100 |                   
 src/middleware      |     100 |      100 |     100 |     100 |                   
  auth.ts            |     100 |      100 |     100 |     100 |                   
  validate.ts        |     100 |      100 |     100 |     100 |                   
 src/routes          |     100 |      100 |     100 |     100 |                   
  auth.routes.ts     |     100 |      100 |     100 |     100 |                   
  booking.routes.ts  |     100 |      100 |     100 |     100 |                   
  event.routes.ts    |     100 |      100 |     100 |     100 |                   
 src/schemas         |     100 |      100 |     100 |     100 |                   
  auth.schema.ts     |     100 |      100 |     100 |     100 |                   
  booking.schema.ts  |     100 |      100 |     100 |     100 |                   
  event.schema.ts    |     100 |      100 |     100 |     100 |                   
 src/services        |     100 |    97.67 |     100 |     100 |                   
  auth.service.ts    |     100 |      100 |     100 |     100 |                   
  booking.service.ts |     100 |      100 |     100 |     100 |                   
  event.service.ts   |     100 |    95.65 |     100 |     100 | 47                
---------------------|---------|----------|---------|---------|-------------------
Test Suites: 8 passed, 8 total
Tests:       65 passed, 65 total
Snapshots:   0 total
Time:        18.339 s, estimated 38 s
Ran all test suites.
```

## Frontend

```text
> event-ticket-booking-frontend@1.0.0 test:report
> vitest run --reporter=verbose --coverage


 RUN  v5.1.2 C:/cubastion/sample/frontend
      Coverage enabled with v8

 ✓ src/features/admin/adminStats.test.ts > summarise > counts upcoming events, sums seats and counts sold-out events 5ms
 ✓ src/features/admin/adminStats.test.ts > summarise > is all zeros for no events 0ms
 ✓ src/lib/eventStatus.test.ts > hasStarted > is true when now equals startsAt 4ms
 ✓ src/lib/eventStatus.test.ts > hasStarted > is true after startsAt 0ms
 ✓ src/lib/eventStatus.test.ts > hasStarted > is false before startsAt 0ms
 ✓ src/lib/eventStatus.test.ts > isSoldOut > is true when seatsAvailable is 0 0ms
 ✓ src/lib/eventStatus.test.ts > isSoldOut > is false when seats remain 0ms
 ✓ src/lib/format.test.ts > formatPrice > formats rupees with Indian digit grouping 4ms
 ✓ src/lib/format.test.ts > formatPrice > keeps two decimals for small amounts 1ms
 ✓ src/lib/format.test.ts > formatDateTime > shows day, month, year and time 1ms
 ✓ src/features/admin/EventForm.test.tsx > EventForm > asks for seats when creating a new event 180ms
 ✓ src/features/admin/EventForm.test.tsx > EventForm > does not offer a seats field when editing (seats change only via Add seats) 31ms
 ✓ src/features/admin/EventForm.test.tsx > EventForm > pre-fills the fields when editing 15ms
 ✓ src/features/admin/EventForm.test.tsx > EventForm > moves keyboard focus into the form when it opens 13ms
 ✓ src/components/Sidebar.test.tsx > Sidebar > shows Events and My bookings for every user 152ms
 ✓ src/components/Sidebar.test.tsx > Sidebar > hides the Admin link for regular users 10ms
 ✓ src/components/Sidebar.test.tsx > Sidebar > shows the Admin link for admins 13ms
 ✓ src/features/bookings/BookingCard.test.tsx > BookingCard > shows a Cancel button for a confirmed booking on an upcoming event 146ms
 ✓ src/features/bookings/BookingCard.test.tsx > BookingCard > hides Cancel when the booking is cancelled 10ms
 ✓ src/features/bookings/BookingCard.test.tsx > BookingCard > hides Cancel when the event has started 6ms
 ✓ src/features/bookings/BookingCard.test.tsx > BookingCard > shows the total paid formatted in rupees 6ms
 ✓ src/features/bookings/BookingCard.test.tsx > BookingCard > calls onCancel with the booking when Cancel is clicked 58ms
 ✓ src/features/events/EventCard.test.tsx > EventCard > renders an enabled Book button for an upcoming event with seats 153ms
 ✓ src/features/events/EventCard.test.tsx > EventCard > disables the button and says "Sold out" when no seats remain 9ms
 ✓ src/features/events/EventCard.test.tsx > EventCard > disables the button and says "Started" once the event has begun 8ms
 ✓ src/features/events/EventCard.test.tsx > EventCard > calls onBook with the event when Book is clicked 59ms
 ✓ src/features/events/EventCard.test.tsx > EventCard > shows the price in rupees and the seats left 12ms

 Test Files  7 passed (7)
      Tests  27 passed (27)
   Start at  17:03:08
   Duration  4.00s (environment 70%, setup 17%, import 5%, tests 4%, worker 3%, transform 1%)

 % Coverage report from v8
-------------------|---------|----------|---------|---------|--------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s  
-------------------|---------|----------|---------|---------|--------------------
All files          |   72.15 |    82.05 |   68.57 |      72 |                    
 components        |   93.33 |    77.77 |     100 |   92.85 |                    
  Brand.tsx        |     100 |       60 |     100 |     100 | 4-5                
  Field.tsx        |      80 |       75 |     100 |      75 | 32                 
  Sidebar.tsx      |     100 |       75 |     100 |     100 | 7                  
 features/admin    |   55.55 |    73.07 |   41.17 |   55.88 |                    
  EventForm.tsx    |   51.51 |    73.07 |   28.57 |   51.61 | 48-63,74-90,99-106 
 features/bookings |     100 |    93.33 |     100 |     100 |                    
  BookingCard.tsx  |     100 |    93.33 |     100 |     100 | 36                 
 features/events   |     100 |    88.88 |     100 |     100 |                    
  EventCard.tsx    |     100 |    88.88 |     100 |     100 | 32-33              
 lib               |   68.75 |      100 |   85.71 |   66.66 |                    
  types.ts         |   16.66 |      100 |       0 |   16.66 | 48-54              
-------------------|---------|----------|---------|---------|--------------------

=============================== Coverage summary ===============================
Statements   : 72.15% ( 57/79 )
Branches     : 82.05% ( 64/78 )
Functions    : 68.57% ( 24/35 )
Lines        : 72% ( 54/75 )
================================================================================
```
