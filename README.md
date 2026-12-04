# Atoms & Matter

A browser-based Grade 9 to Grade 10 Sri Lankan science course baseline for IS 4000 Educational Technology, Group 08, University of Moratuwa.

## Run locally

```sh
nvm use
npm ci
npm run dev
```

Open http://localhost:3000. Use **Start Unit 1 Free** to explore as a guest, or go to **Log in** for the prefilled Demo Student and Examiner profiles. In Lesson 1.1, open **Practice** for the temperature and compression simulator. On the landing page, open **How It Works** and choose **Open 3D model** for the procedural salt lattice.

Profiles, progress, glossary entries, replies, and journal entries are browser-local. The demo student and example posts are fictional. Local registration uses a salted verifier and requires localhost or HTTPS. Use a throwaway password. A person who controls the browser can access its stored data.

Lesson 1.1 is complete. The other seven routes include outcomes, timed stages, worked tables, illustrations, and prompts. Unit assessment content and new interactive widgets are owned by their respective contributors. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Checks

```sh
npm run lint
npm run format:check
npm run typecheck
npm run validate-content
npm run build
npm run build:analyze
```

Next.js 16.5.0 is the stable release used for this build. Google’s Inter, Plus Jakarta Sans, and JetBrains Mono are bundled locally through Fontsource for reproducible builds. Some practical defaults include guest access to all lessons, no optional third-party media on the initial page, and explicit 3D activation.

The design follows the brief’s warm paper and teal system. Upstream design references were Impeccable 4.13.1 ([source](https://github.com/pbakaus/impeccable/tree/63469aab280ac4e0829ef97f85f7a224c85569ca)) and Taste 2.5.1 ([source](https://github.com/Leonxlnx/taste-skill/tree/952435f63acece7d2fcb4b4d3c1786c1c43603e0)). The live particle lab leads the landing page, course tools use a restrained reading and operation layout, and page checks cover keyboard and touch sizes.

The repository starts without a remote. Activate automatic GitHub reviews by replacing the organizational comments in CODEOWNERS with the team’s verified handles when the project is published.
