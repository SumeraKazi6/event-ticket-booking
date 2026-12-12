# AI Usage and Chat History

This folder documents how AI tools were used in this project. The **complete, unedited conversations** are the links and files in section 1. The table in section 2 is only an index to help you find things in them; it does not replace the chat history.

## 1. Chat histories

| # | Tool | Used for | Full conversation |
|---|---|---|---|
| 1 | Claude (Anthropic) | Planning, backend, tests (TDD), frontend logic, test report, README, deployment settings, Git commands | https://claude.ai/share/e5960809-145e-443c-9e96-1875031fa419 |
| 2 | ChatGPT (OpenAI), first conversation | Visual redesign of the frontend | https://chatgpt.com/share/6b1d6905-5374-83e8-8238-66b90c1b5a0c |
| 3 | ChatGPT (OpenAI), second conversation | Deployment (Railway and Vercel) and Git commands | https://chatgpt.com/share/6b1d6998-ad34-83e8-97fd-912b1c1896be |

## 2. How AI was used, step by step

| # | Area | Tool | How AI was used | What I did myself | Git commits to look for |
|---|---|---|---|---|---|
| 1 | Project setup | Claude | Proposed the folder structure, tech stack and build order; gave the Git and GitHub commands | Created the repository and ran every command | initialise project structure |
| 2 | Health check endpoint (first TDD cycle) | Claude | Wrote the first failing test and the code to make it pass | Ran the tests and committed red and green separately | health check |
| 3 | Database and registration | Claude | Prisma and SQLite setup; registration tests, code and refactor | Ran the migrations and tests | Prisma, registration |
| 4 | Login with JWT | Claude | Login tests and implementation | Ran the tests | login |
| 5 | Event creation and admin authorization | Claude | Auth middleware and admin-only event creation | Ran the tests | event creation |
| 6 | List, update and delete events | Claude | Tests, code and a refactor of the shared error check | Ran the tests | list, update and delete |
| 7 | Event search | Claude | Search filters with tests | Ran the tests | event search |
| 8 | Booking and add seats | Claude | Booking in a transaction so seats cannot be oversold, with a concurrency test | Ran the tests | booking |
| 9 | My bookings and cancellation | Claude | Tests, code and a refactor | Ran the tests | cancellation |
| 10 | CORS, admin seed and coverage | Claude | Tests and code for CORS and the admin seed script | Ran the tests and the seed | CORS, seed |
| 11 | Admin list of all events | Claude | Added a backend endpoint and Past badge test-first | Noticed that past events disappeared from the admin panel; decided that admins may also book | admin list-all, past events |
| 12 | Frontend setup, API client and login form | Claude | Vite, React and Tailwind setup; component tests and code | Fixed a Testing Library and Vitest version conflict with Claude's help | frontend testing, auth form |
| 13 | Dashboard, search and booking UI | Claude | Event card and dashboard tests and components | Ran the tests and tried it in the browser | dashboard |
| 14 | My Bookings page and navigation | Claude | Tests and components | Tried the booking and cancel flow in the browser | My Bookings |
| 15 | Admin panel and event form logic | Claude | Tests and components | Tried the admin flow in the browser | admin panel |
| 16 | Frontend visual redesign | ChatGPT | Redesigned the login and registration page, dashboard, event cards, navigation bar, admin panel and event form with a bronze, champagne gold and ivory palette | Reviewed and integrated the changes; updated the component tests after labels were renamed (Claude helped diagnose) | Redesign authentication UI, redesign admin panel, update component tests |
| 17 | Test report and README | Claude | Report generator that produces tables; README structure | Wrote the Reflection in my own words (Claude corrected grammar) | TEST_REPORT, README |
| 18 | Deployment (Railway and Vercel) | ChatGPT and Claude | ChatGPT helped with the deployment steps (second ChatGPT conversation); Claude suggested the Railway start script and settings | Chose Railway and Vercel and created both deployments myself | production start script, frontend .env.production |
| 19 | Git and GitHub commands | Claude and ChatGPT | Claude gave the commit and push commands throughout the project; ChatGPT helped with some Git commands in its second conversation | Ran every command and wrote the commit history | all commits |

## 3. Commit co-author trailers

Commits where an AI tool helped include a `Co-authored-by` trailer. List them with:

~~~
git log --grep="Co-authored-by" --oneline
~~~

Note: some commits where ChatGPT helped (the frontend redesign, and help with deployment and Git commands) were made without the trailer. The chats listed in section 1 document that help.

