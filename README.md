# PMD — Personal Command Center

PMD (المساحة الشخصية) is an Arabic, right-to-left web app for planning your day and tracking your work. It brings tasks, schedules, habits, and notes into one personal dashboard alongside a workspace for projects and clients.

[Open the hosted app](https://pmd-jet.vercel.app)

Use the **Change language** button between **Search** and **All sections** to switch between Arabic (RTL) and English (LTR). The choice stays in your browser. English currently covers navigation, the home dashboard, tasks, quick add, global search, and most section headers. Some workspace controls and forms are still in Arabic.

## Features

- **Daily planning.** Organize tasks and subtasks, add work quickly, and switch between the daily plan, calendar, and task board.
- **Personal routines.** Track habits, goals, reminders, and journal entries. The personal workspace also includes money tracking and a section for religious routines.
- **Work dashboard.** Keep track of clients, projects, progress updates, and project pricing.

## Run locally

Use Node.js 24 and pnpm 11.

```bash
git clone https://github.com/sayouuuuud/pmd.git
cd pmd
pnpm install --frozen-lockfile --ignore-scripts
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). The app can run without database credentials in local mode, which stores supported data in the browser.

### Optional account setup

To work on sign-in or server-side persistence, copy [`.env.example`](.env.example) to `.env.local` and set these values for a development environment.

| Variable | Value |
| --- | --- |
| `DATABASE_URL` | A connection string for a development Neon PostgreSQL database. |
| `BETTER_AUTH_SECRET` | A long, random secret for Better Auth. |
| `BETTER_AUTH_URL` | The app’s base URL, such as `http://localhost:3000`. |

Review the [migration inventory](docs/migration-inventory-phase-2.md) before initializing the database. Some SQL migrations are outside the Drizzle migration journal. Experimental features such as the client portal, workspace sharing, and billing are off by default. See the [feature flags](docs/feature-flags.md) for their controls and current status.

## Development

The app uses Next.js App Router, React, TypeScript, and Tailwind CSS. Better Auth handles sign-in, and Drizzle connects the server to Neon PostgreSQL.

| Path | Contents |
| --- | --- |
| [`app/`](app/) | Pages and API route handlers |
| [`components/`](components/) | Dashboard, workspace, and shared UI |
| [`lib/`](lib/) | Client state, domain logic, and feature flags |
| [`server/`](server/) | Authentication, database schema, and workspace access |
| [`e2e/`](e2e/) | Playwright browser tests |

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

For browser tests, run `pnpm exec playwright install chromium` once, then `pnpm test:e2e`.

## License

PMD is released under the [MIT License](LICENSE).
