# Atoms & Matter

A desktop-first Grade 9 to Grade 10 Sri Lankan science course for IS 4000 Educational Technology, Group 08, University of Moratuwa.

## Run locally

```sh
nvm use
npm ci
npm run dev
```

Open http://localhost:3000. **Choose profile** offers a guest, a sample learner, the five-stop examiner tour, and local aliases. In Lesson 1.1, open **Lab and review** for separate water-heating and air-compression experiments. The landing page has a salt explorer with an optional 3D model. Download a lesson for its offline reading copy, including the narration transcript. Download the matching MP3 separately to listen offline.

Profiles, notes and contributions stay in this browser and can be read by anyone with access to it. Use an alias. The profile menu can export or delete the active profile’s work. Local records are stored independently. For concurrent edits to the same journal week, the last successful save wins and other open tabs receive the updated record. Data from the previous version is migrated when readable, with stored email and password material omitted. The examiner and learner examples are fictional.

All eight 45-minute lessons include explanations, worked examples, browser labs, end-of-lesson review questions and offline reading copies. They also include [on-demand Underdog Woof narration](docs/narration.md). Four mastery checks and a KCl transfer capstone contribute 20% each. See [Field guide and instructional plates](docs/field-guide.md), [Course design and figure sources](docs/reading-redesign.md) and [Lecture traceability](docs/lecture-content.md). See [Contributor guide](CONTRIBUTING.md), [Desktop verification](docs/desktop-verification.md), and [Audit coverage](docs/audit-coverage.md).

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
