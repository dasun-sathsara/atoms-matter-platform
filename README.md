# Atoms & Matter

A desktop-first Grade 9 to Grade 10 Sri Lankan science course for IS 4000 Educational Technology, Group 08, University of Moratuwa.

## Run locally

```sh
nvm use
npm ci
npm run dev
```

Open http://localhost:3000. **Choose profile** offers sign-in with a username and password account, a guest, a sample learner, the five-stop examiner tour, and local profiles saved on this browser. In Lesson 1.1, open **Lab and review** for separate water-heating and air-compression experiments. The landing page has a salt explorer with an optional 3D model. Download a lesson for its offline reading copy, including the narration transcript. Download the matching MP3 separately to listen offline.

Accounts use a username and password only. No email address or phone number is asked for. Signed-in learners save lesson progress, checkpoint attempts, written responses, journal entries and the glossary language preference to their account, so the work follows them across browsers and devices. Glossary terms and forum replies from signed-in learners are shared with authorship, and each learner can delete only their own posts. Journal entries stay private to the account that wrote them.

Guest, sample learner, examiner and older local profiles keep working in this browser. Their notes can be read by anyone with access to this browser, so keep them fictional. A signed-in learner can use **Import work from this browser** in the profile menu to copy a local profile into the account. Import asks first and leaves the local copy in place. The profile menu can export a profile’s work as JSON. Deleting work removes lesson records, journal entries, written responses and the learner’s own glossary and forum posts. For signed-in accounts the deletion runs on the server. For local profiles it runs in this browser. Data from the previous version is migrated when readable, with stored email and password material omitted. The examiner and learner examples are fictional.

All eight 45-minute lessons include explanations, worked examples, browser labs, end-of-lesson review questions and offline reading copies. They also include [on-demand Underdog Woof narration](docs/narration.md). Four mastery checks and a KCl transfer capstone contribute 20% each. See [Field guide and instructional plates](docs/field-guide.md), [Course design and figure sources](docs/reading-redesign.md) and [Lecture traceability](docs/lecture-content.md). See [Contributor guide](CONTRIBUTING.md), [Desktop verification](docs/desktop-verification.md), and [Audit coverage](docs/audit-coverage.md).

## Account server

The account server lives in the same Next.js app under `src/app/api` and `src/lib/server`. It stores accounts, sessions, learner records, glossary terms and forum replies in Postgres. Set `DATABASE_URL` (or `POSTGRES_URL`) to a Postgres connection string. Migrations in `src/lib/server/db.ts` run on the first request that needs the database and record their version in `schema_migrations`. Local development can point that variable at any Postgres database.

## Checks

```sh
npm run lint
npm run format:check
npm run typecheck
npm run validate-content
npm run build
npm run build:analyze
```

Next.js 16.5.0 bundles Inter, Plus Jakarta Sans, and JetBrains Mono locally. The paper and teal interface follows the course brief and guidance from [Impeccable 4.13.1](https://github.com/pbakaus/impeccable/tree/63469aab280ac4e0829ef97f85f7a224c85569ca) and [Taste 2.5.1](https://github.com/Leonxlnx/taste-skill/tree/952435f63acece7d2fcb4b4d3c1786c1c43603e0).

The GitHub URL and automatic CODEOWNERS review assignments require the project’s verified repository and handles.
