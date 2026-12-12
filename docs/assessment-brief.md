# Assessment brief (as received) — TDD Kata: Event Ticket Booking System

> Kept here verbatim-in-substance so the design, plan and README can be checked
> against the original wording. Formatting only; no requirements changed.

## Objective

Design, build, and test a full-stack Event Ticket Booking System. Tests skills in
API development, database management, frontend implementation, testing, and
modern development workflows, including the use of AI tools.

## Core requirements

### 1. Backend API (RESTful)

- **Technology:** Node.js/TypeScript (Express/NestJS), Python (Django/FastAPI), or Ruby (Rails).
- **Database:** must connect to a database (e.g. PostgreSQL, MongoDB, SQLite). An in-memory database is not sufficient.
- **User authentication:** users register and log in; token-based auth (e.g. JWT) secures certain endpoints.

**Endpoints**

- Auth: `POST /api/auth/register`, `POST /api/auth/login`
- Events (protected):
  - `POST /api/events` — add a new event (admin only)
  - `GET /api/events` — list all upcoming events
  - `GET /api/events/search` — search by name, venue, category, date range, or price range
  - `PUT /api/events/:id` — update an event (admin only)
  - `DELETE /api/events/:id` — delete an event (admin only)
- Bookings (protected):
  - `POST /api/events/:id/book` — book tickets; body `{ "tickets": 2 }`; seats available decrease by that amount
  - `POST /api/events/:id/add-seats` — body `{ "seats": 50 }` (admin only)
  - `GET /api/bookings/me` — the logged-in user's bookings
  - `POST /api/bookings/:id/cancel` — cancel a booking (only the user who made it)

Each event has a unique ID, event code, name, venue, category (e.g. concert,
conference, sports, theatre), date and time, ticket price, and number of seats
available.

**Business rules**

- **Unique event code:** no two events may share an event code. Adding or updating with an existing code must be rejected with a clear error.
- **Ticket count:** a whole number of at least 1 and not more than the seats available. Invalid requests rejected with a clear error; seats available must not change.
- **No past events:** an event whose date and time have passed cannot be booked.
- **Booking record:** every successful booking stores the user, the event, the number of tickets, the total price (ticket price at the time of booking × tickets), the date and time of booking, and a status (confirmed or cancelled).
- **Cancellation:** only the user who made a booking can cancel it, and only before the event starts. Cancelling marks the booking cancelled and returns its tickets to seats available. A booking cannot be cancelled twice.

### 2. Frontend application

- **Technology:** HTML5, CSS3, Tailwind, React (SPA).
- **Functionality:**
  - Registration and login forms.
  - Dashboard/homepage showing all upcoming events.
  - Search and filter events.
  - A "Book" button on each event letting the user choose how many tickets; disabled if sold out or already started.
  - A "My Bookings" page listing the user's bookings with a "Cancel" button on bookings that can still be cancelled.
  - (Admin) UI to add, update, delete events and add seats.
- **Design:** visually appealing, responsive, great UX.

## Process & technical guidelines

1. **TDD:** tests before implementation; clear Red-Green-Refactor pattern in commit history, especially for backend logic. High, meaningful coverage.
2. **Clean code:** readable, maintainable, SOLID, documented, clear naming.
3. **Git:** frequent commits with clear, descriptive messages narrating the journey.
4. **AI usage policy:**
   - Every AI-assisted commit adds the AI as co-author: two blank lines then `Co-authored-by: AI Tool Name <AI@users.noreply.github.com>` at the end of the message.
   - README must include a section titled **"My AI Usage"**: which tools, how they were used, and a reflection on how AI affected the workflow.
   - Be ready to discuss AI usage in the interview.

## Deliverables

- Public Git repository link or Git bundle.
- Comprehensive `README.md`: project explanation, local setup for backend and frontend, screenshots, "My AI Usage", a test report.
- `prompts/` folder at the repo root with the AI chat history exactly as the tool exports it (.md/.json/.jsonl/.txt) or public share links — every session, not summarised, edited or converted. Credentials, personal information and local file paths may be redacted.
- Optional: link to a deployed live application.

Fresh submission: new repository; first commit dated after receiving the
assessment. No plagiarism.
