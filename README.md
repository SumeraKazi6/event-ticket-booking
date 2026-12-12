# TicketHub - Event Ticket Booking System

A full-stack event ticket booking app built test-first (TDD) for the Incubyte TDD Kata. Users can register, browse and search upcoming events, book tickets and cancel bookings. Admins can manage events and seats.

## Live demo

- **App:** https://tickethub-frontend-eight.vercel.app
- **API health check:** https://event-ticket-booking-production.up.railway.app/api/health

The frontend is hosted on Vercel and the backend on Railway, with a SQLite database. Free-tier services can sleep when idle, so the first request after a quiet period may be slow.

Register a normal user yourself. The admin account for trying the Admin tab is shared separately with the reviewers; locally you can create your own admin with `npm run seed` (see below).

## Screenshots

| Login | Dashboard |
|---|---|
| ![Login](Docs/screenshots/01-login.png) | ![Dashboard](Docs/screenshots/02-dashboard.png) |

| Search | My Bookings |
|---|---|
| ![Search](Docs/screenshots/03-search.png) | ![My Bookings](Docs/screenshots/04-my-bookings.png) |

![Admin panel](Docs/screenshots/05-admin.png)

## Tech stack

- **Backend:** Node.js, TypeScript, Express 5, Prisma, SQLite, JWT, bcrypt, Zod
- **Frontend:** React, Vite, Tailwind CSS, HTML5, CSS3
- **Testing:** Vitest, Supertest (backend), React Testing Library (frontend)
- **Hosting:** Vercel (frontend), Railway (backend)

## Project structure

~~~
backend/    API: prisma/ (schema, migrations), src/ (routes, services, schemas, middleware), tests/
frontend/   React app: public/, src/ (components, API client)
Docs/       screenshots, test report and the report generator
prompts/    AI chat history and AI usage index
~~~

## Running locally

Requires Node.js 22 or newer.

### Backend

~~~bash
cd backend
npm install
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
# Edit .env: set JWT_SECRET, ADMIN_EMAIL and ADMIN_PASSWORD (8+ characters)
npx prisma migrate deploy
npx prisma generate
npm run seed                # creates the admin account
npm run dev                 # http://localhost:4000
~~~

### Frontend

~~~bash
cd frontend
npm install
npm run dev                 # http://localhost:5173
~~~

The frontend talks to `http://localhost:4000/api` by default. Production builds use the address in `frontend/.env.production`.

Log in with the admin email and password from `.env` to see the Admin tab, or register a normal user.

## Running the tests

~~~bash
cd backend && npm test          # API tests
cd backend && npm run coverage  # with coverage report
cd frontend && npm test         # component tests
~~~

## API

All endpoints except register and login need an `Authorization: Bearer <token>` header.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | /api/auth/register | Public | Create an account |
| POST | /api/auth/login | Public | Log in and receive a JWT |
| GET | /api/events | User | List upcoming events |
| GET | /api/events/search | User | Filter by name, venue, category, from/to, minPrice/maxPrice |
| GET | /api/events/all | Admin | List all events, including past ones |
| POST | /api/events | Admin | Create an event |
| PUT | /api/events/:id | Admin | Update an event |
| DELETE | /api/events/:id | Admin | Delete an event |
| POST | /api/events/:id/book | User | Book tickets `{ "tickets": 2 }` |
| POST | /api/events/:id/add-seats | Admin | Add seats `{ "seats": 50 }` |
| GET | /api/bookings/me | User | List my bookings |
| POST | /api/bookings/:id/cancel | Owner | Cancel a booking |

## Design decisions

- **Seats are never oversold.** Booking checks and reduces seats in one database statement inside a transaction, and a test sends two simultaneous requests for the last seats.
- **No booking or cancelling after an event starts.** Enforced in the API, and the Book button is disabled in the UI.
- **Cancelling twice cannot return seats twice.** Only a confirmed booking is changed, so seats are restored exactly once.
- **Prices are whole rupees** (integers) to avoid rounding errors in totals.
- **Admins can book tickets too.** The kata marks only event management as admin-only.
- **Events with bookings cannot be deleted**, so booking records are kept.
- **Past events:** users see only upcoming events, as the kata requires. Admins get a separate list of all events so they can manage past ones too.
- **Users cannot make themselves admin.** The role is ignored at registration, and the admin is created with `npm run seed`.
- **Search covers upcoming events only**, like the main list, and the "to" date includes the whole end day.
- Backend code is split into routes (HTTP), services (business rules) and schemas (validation).

## Test report

| Suite | Test files | Tests | Passed | Failed |
|---|---|---|---|---|
| Backend | 10 | 54 | 54 | 0 |
| Frontend | 7 | 28 | 28 | 0 |

The full report, with every test and the backend coverage table, is in [Docs/TEST_REPORT.md](Docs/TEST_REPORT.md).

The git history follows Red, Green, Refactor: each feature starts with a failing `test:` commit, then a `feat:` commit that makes it pass, followed by a `refactor:` commit where code was reorganised. The frontend visual redesign was done afterwards with ChatGPT, outside the TDD cycle, and the tests were then updated to match.

## My AI Usage

**Tools used:** Claude (Anthropic) and ChatGPT (OpenAI). The detailed usage table and the links to all the full conversations are in [prompts/README.md](prompts/README.md).

**How I used them:**
- **Claude:** Helped to plan the project structure and build order; helped with the backend (API, database, authentication, business rules), the React components' logic, and the tests, which I ran and committed step by step in a Red, Green, Refactor pattern. It also helped me with deployment.
- **ChatGPT:** helped me redesign the whole frontend visually: the login and registration page, dashboard, event cards, navigation bar, admin panel and event form, using a bronze, champagne gold and ivory colour palette. I reviewed and integrated those changes.
- **ChatGPT (a second, separate conversation):** helped me with deployment (Railway and Vercel) and some Git commands.
- Commits where an AI helped include a `Co-authored-by` trailer.
- The redesign renamed some labels and buttons, which broke the component tests that Claude had helped write. I updated the tests to the new wording in a separate commit.

**Reflection:** AI played a major role in building this project. It helped me generate boilerplate code, establish the folder structure, implement features, style the user interface and set up deployment, which made development faster.

However, I learned that AI-generated code should not be accepted blindly. Sometimes the code did not match my requirements, followed generic patterns, or produced a UI design I did not like. I reviewed the suggestions, modified the structure, variable naming and look of the frontend to suit my preferences, and used only the solutions that made sense for the project.

Following Test-Driven Development (TDD) helped me identify cases where the implementation failed to meet the expected behavior. Writing and running tests helped me understand potential failure scenarios, validate the requirements, and refine the implementation until the tests passed.

Going forward, I want to improve my understanding of code architecture, folder organization and maintainable design principles. I also plan to extend this project with additional features while maintaining good test coverage and code quality.


