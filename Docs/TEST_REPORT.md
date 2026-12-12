# Test Report

Generated on 2026-12-12 with Node v24.11.1.

## Backend tests (Vitest + Supertest)

### Summary

| Test files | Tests | Passed | Failed | Result |
| --- | --- | --- | --- | --- |
| 10 | 54 | 54 | 0 | PASS |

### Results by file

| File | Tests | Passed | Failed | Time (ms) |
| --- | --- | --- | --- | --- |
| tests/auth.login.test.ts | 4 | 4 | 0 | 706 |
| tests/auth.register.test.ts | 5 | 5 | 0 | 572 |
| tests/bookings.create.test.ts | 10 | 10 | 0 | 669 |
| tests/bookings.manage.test.ts | 8 | 8 | 0 | 750 |
| tests/events.admin-list.test.ts | 2 | 2 | 0 | 95 |
| tests/events.create.test.ts | 6 | 6 | 0 | 169 |
| tests/events.manage.test.ts | 8 | 8 | 0 | 386 |
| tests/events.search.test.ts | 7 | 7 | 0 | 492 |
| tests/health.test.ts | 1 | 1 | 0 | 43 |
| tests/setup.test.ts | 3 | 3 | 0 | 367 |

### Every test

| File | Suite | Test | Result | Time (ms) |
| --- | --- | --- | --- | --- |
| tests/auth.login.test.ts | POST /api/auth/login | returns a token for correct credentials | PASS | 297 |
| tests/auth.login.test.ts | POST /api/auth/login | rejects a wrong password | PASS | 186 |
| tests/auth.login.test.ts | POST /api/auth/login | gives the same error for an unknown email | PASS | 122 |
| tests/auth.login.test.ts | POST /api/auth/login | rejects missing fields | PASS | 101 |
| tests/auth.register.test.ts | POST /api/auth/register | creates a user without exposing the password | PASS | 160 |
| tests/auth.register.test.ts | POST /api/auth/register | stores the password as a hash | PASS | 97 |
| tests/auth.register.test.ts | POST /api/auth/register | rejects a duplicate email | PASS | 216 |
| tests/auth.register.test.ts | POST /api/auth/register | rejects invalid input | PASS | 19 |
| tests/auth.register.test.ts | POST /api/auth/register | does not let a user make themselves admin | PASS | 80 |
| tests/bookings.create.test.ts | Booking tickets | stores the booking and reduces the seats | PASS | 95 |
| tests/bookings.create.test.ts | Booking tickets | rejects invalid ticket counts | PASS | 64 |
| tests/bookings.create.test.ts | Booking tickets | rejects more tickets than are available | PASS | 43 |
| tests/bookings.create.test.ts | Booking tickets | rejects a past event | PASS | 58 |
| tests/bookings.create.test.ts | Booking tickets | returns 404 for an unknown event | PASS | 47 |
| tests/bookings.create.test.ts | Booking tickets | never oversells when two requests arrive together | PASS | 80 |
| tests/bookings.create.test.ts | Adding seats | lets an admin add seats | PASS | 73 |
| tests/bookings.create.test.ts | Adding seats | forbids regular users | PASS | 53 |
| tests/bookings.create.test.ts | Adding seats | rejects an invalid seat count | PASS | 49 |
| tests/bookings.create.test.ts | Deleting a booked event | is refused so booking records are kept | PASS | 106 |
| tests/bookings.manage.test.ts | GET /api/bookings/me | requires a token | PASS | 101 |
| tests/bookings.manage.test.ts | GET /api/bookings/me | returns only the user's bookings with event details | PASS | 93 |
| tests/bookings.manage.test.ts | POST /api/bookings/:id/cancel | cancels the booking and returns the seats | PASS | 91 |
| tests/bookings.manage.test.ts | POST /api/bookings/:id/cancel | forbids cancelling someone else's booking | PASS | 77 |
| tests/bookings.manage.test.ts | POST /api/bookings/:id/cancel | cannot cancel twice | PASS | 112 |
| tests/bookings.manage.test.ts | POST /api/bookings/:id/cancel | cannot cancel after the event has started | PASS | 78 |
| tests/bookings.manage.test.ts | POST /api/bookings/:id/cancel | returns 404 for an unknown booking | PASS | 77 |
| tests/bookings.manage.test.ts | POST /api/bookings/:id/cancel | returns seats only once for simultaneous cancels | PASS | 120 |
| tests/events.admin-list.test.ts | GET /api/events/all | forbids regular users | PASS | 46 |
| tests/events.admin-list.test.ts | GET /api/events/all | lets an admin see past and upcoming events, newest first | PASS | 49 |
| tests/events.create.test.ts | POST /api/events | requires a token | PASS | 54 |
| tests/events.create.test.ts | POST /api/events | rejects an invalid token | PASS | 7 |
| tests/events.create.test.ts | POST /api/events | forbids regular users | PASS | 8 |
| tests/events.create.test.ts | POST /api/events | lets an admin create an event | PASS | 18 |
| tests/events.create.test.ts | POST /api/events | rejects a duplicate event code | PASS | 65 |
| tests/events.create.test.ts | POST /api/events | rejects invalid details | PASS | 17 |
| tests/events.manage.test.ts | Managing events | requires a token to list events | PASS | 73 |
| tests/events.manage.test.ts | Managing events | lists only upcoming events, soonest first | PASS | 44 |
| tests/events.manage.test.ts | Managing events | lets an admin update an event | PASS | 64 |
| tests/events.manage.test.ts | Managing events | rejects changing to an existing code | PASS | 95 |
| tests/events.manage.test.ts | Managing events | rejects an invalid update | PASS | 26 |
| tests/events.manage.test.ts | Managing events | forbids regular users from deleting | PASS | 28 |
| tests/events.manage.test.ts | Managing events | lets an admin delete an event | PASS | 42 |
| tests/events.manage.test.ts | Managing events | returns a clear 404 for an unknown event | PASS | 13 |
| tests/events.search.test.ts | GET /api/events/search | matches part of a name, ignoring case | PASS | 106 |
| tests/events.search.test.ts | GET /api/events/search | filters by venue | PASS | 53 |
| tests/events.search.test.ts | GET /api/events/search | filters by category | PASS | 51 |
| tests/events.search.test.ts | GET /api/events/search | filters by date range, including the end date | PASS | 62 |
| tests/events.search.test.ts | GET /api/events/search | filters by price range | PASS | 73 |
| tests/events.search.test.ts | GET /api/events/search | never returns past events | PASS | 60 |
| tests/events.search.test.ts | GET /api/events/search | rejects invalid filters | PASS | 87 |
| tests/health.test.ts | GET /api/health | reports that the API is running | PASS | 43 |
| tests/setup.test.ts | CORS | allows the frontend origin | PASS | 41 |
| tests/setup.test.ts | ensureAdmin | creates an admin with a hashed password | PASS | 156 |
| tests/setup.test.ts | ensureAdmin | can be run twice without creating duplicates | PASS | 169 |

## Backend code coverage

| File | Statements | Branches | Functions | Lines |
| --- | --- | --- | --- | --- |
| src/app.ts | 100% | 100% | 100% | 100% |
| src/config.ts | 100% | 50% | 100% | 100% |
| src/db-errors.ts | 100% | 100% | 100% | 100% |
| src/errors.ts | 100% | 100% | 100% | 100% |
| src/middleware/auth.ts | 100% | 100% | 100% | 100% |
| src/middleware/error-handler.ts | 100% | 25% | 100% | 100% |
| src/parse-id.ts | 100% | 50% | 100% | 100% |
| src/prisma.ts | 100% | 100% | 100% | 100% |
| src/routes/auth.routes.ts | 100% | 100% | 100% | 100% |
| src/routes/booking.routes.ts | 100% | 100% | 100% | 100% |
| src/routes/event.routes.ts | 100% | 95.83% | 100% | 100% |
| src/schemas/auth.schema.ts | 100% | 100% | 100% | 100% |
| src/schemas/event.schema.ts | 100% | 100% | 100% | 100% |
| src/seed.ts | 0% | 0% | 0% | 0% |
| src/server.ts | 0% | 0% | 0% | 0% |
| src/services/admin.service.ts | 100% | 100% | 100% | 100% |
| src/services/auth.service.ts | 88.88% | 66.66% | 100% | 88.88% |
| src/services/booking.service.ts | 100% | 100% | 100% | 100% |
| src/services/event.service.ts | 93.1% | 88.88% | 100% | 93.1% |
| src/services/login.service.ts | 100% | 100% | 100% | 100% |
| **All files** | 93.49% | 90% | 92.3% | 93.49% |

## Frontend tests (Vitest + React Testing Library)

### Summary

| Test files | Tests | Passed | Failed | Result |
| --- | --- | --- | --- | --- |
| 7 | 28 | 28 | 0 | PASS |

### Results by file

| File | Tests | Passed | Failed | Time (ms) |
| --- | --- | --- | --- | --- |
| src/App.test.tsx | 4 | 4 | 0 | 494 |
| src/components/AdminPanel.past.test.tsx | 1 | 1 | 0 | 192 |
| src/components/AdminPanel.test.tsx | 5 | 5 | 0 | 1460 |
| src/components/AuthForm.test.tsx | 5 | 5 | 0 | 1738 |
| src/components/Dashboard.test.tsx | 7 | 7 | 0 | 830 |
| src/components/EventForm.test.tsx | 2 | 2 | 0 | 1336 |
| src/components/MyBookings.test.tsx | 4 | 4 | 0 | 324 |

### Every test

| File | Suite | Test | Result | Time (ms) |
| --- | --- | --- | --- | --- |
| src/App.test.tsx | App | shows the login form when logged out | PASS | 202 |
| src/App.test.tsx | App | lets a logged-in user switch to My Bookings | PASS | 176 |
| src/App.test.tsx | App | hides the Admin tab from regular users | PASS | 59 |
| src/App.test.tsx | App | shows the Admin tab to admins | PASS | 56 |
| src/components/AdminPanel.past.test.tsx | AdminPanel past events | loads every event, including past ones, and marks them | PASS | 192 |
| src/components/AdminPanel.test.tsx | AdminPanel | lists events with edit and delete actions | PASS | 265 |
| src/components/AdminPanel.test.tsx | AdminPanel | creates an event | PASS | 864 |
| src/components/AdminPanel.test.tsx | AdminPanel | deletes an event after confirmation | PASS | 94 |
| src/components/AdminPanel.test.tsx | AdminPanel | shows the server's reason when deleting fails | PASS | 95 |
| src/components/AdminPanel.test.tsx | AdminPanel | adds seats to an event | PASS | 142 |
| src/components/AuthForm.test.tsx | api | sends the token and returns the data | PASS | 11 |
| src/components/AuthForm.test.tsx | api | throws the server's error message | PASS | 4 |
| src/components/AuthForm.test.tsx | AuthForm | logs the user in | PASS | 637 |
| src/components/AuthForm.test.tsx | AuthForm | shows a login error | PASS | 454 |
| src/components/AuthForm.test.tsx | AuthForm | registers and then logs in | PASS | 632 |
| src/components/Dashboard.test.tsx | EventCard | shows the event details | PASS | 97 |
| src/components/Dashboard.test.tsx | EventCard | books the chosen number of tickets | PASS | 281 |
| src/components/Dashboard.test.tsx | EventCard | disables booking when sold out | PASS | 26 |
| src/components/Dashboard.test.tsx | EventCard | disables booking when the event has started | PASS | 13 |
| src/components/Dashboard.test.tsx | Dashboard | loads upcoming events | PASS | 69 |
| src/components/Dashboard.test.tsx | Dashboard | searches with the chosen filters | PASS | 214 |
| src/components/Dashboard.test.tsx | Dashboard | books and confirms | PASS | 129 |
| src/components/EventForm.test.tsx | EventForm | submits the entered details | PASS | 1119 |
| src/components/EventForm.test.tsx | EventForm | is prefilled when editing | PASS | 218 |
| src/components/MyBookings.test.tsx | MyBookings | lists bookings with total and status | PASS | 128 |
| src/components/MyBookings.test.tsx | MyBookings | offers Cancel only on bookings that can still be cancelled | PASS | 114 |
| src/components/MyBookings.test.tsx | MyBookings | cancels a booking | PASS | 75 |
| src/components/MyBookings.test.tsx | MyBookings | explains when there are no bookings | PASS | 6 |
