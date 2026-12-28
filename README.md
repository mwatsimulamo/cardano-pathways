# Cardano Pathways

**Find your path in the Cardano ecosystem.** Say what you want to do (learn, use ADA, build, take part in governance) and get a clear, step-by-step pathway with links to trusted resources. Free, no account, in English and French.

**[Open the site →](https://cardano-pathways.vercel.app)**

[![Cardano Pathways home page](docs/images/home.jpg)](https://cardano-pathways.vercel.app)

|              A pathway, step by step              |                 On a phone, light and dark                 |
| :-----------------------------------------------: | :--------------------------------------------------------: |
| ![The Stake ADA pathway](docs/images/pathway.png) | ![The French home page on a phone](docs/images/mobile.jpg) |

This is an independent community project. It is not an official Cardano Foundation product.

## What you can do

- **Describe your goal** in your own words, or answer a few questions in the guided finder, and get a recommended pathway.
- **Follow a pathway**: 9 pathways and 49 steps, from _Explore Cardano_ to staking, smart contracts, and governance. Each step links to the resources to read next.
- **Browse by direction**: learn, use, build, govern, create, run, contribute, or connect.
- **Search and filter** every pathway in the library.
- **Summarize a pathway** with AI (optional, when an OpenAI key is configured).

Official Cardano sites (documentation, developer portal, GovTool, forum, and similar) stay the source of truth. Cardano Pathways does not replace them; it takes people to the right page at the right moment.

## Contribute

You do not need to write code: pathways, resources, and translations are plain text files in [`content/`](content/). Start with [CONTRIBUTING.md](CONTRIBUTING.md), or [open an issue](https://github.com/mwatsimulamo/cardano-pathways/issues/new/choose).

The rest of this page is for developers.

## Tech stack

| Area                   | Choice                                                                     |
| ---------------------- | -------------------------------------------------------------------------- |
| Runtime                | Node.js 22 (CI); ES modules                                                |
| UI                     | React 19, React Router 7                                                   |
| Build                  | Vite 6, TypeScript 5.8                                                     |
| Hosting                | Vercel (static SPA + serverless API routes)                                |
| Styling                | Tailwind CSS 4 (`@tailwindcss/vite`), self-hosted Overpass font            |
| i18n                   | i18next, react-i18next                                                     |
| Content parsing        | YAML (`yaml`), Zod schemas in `content/schemas/`                           |
| Optional AI            | OpenAI structured output via `/api/interpret` and `/api/summarize-pathway` |
| Unit / component tests | Vitest 3, Testing Library, jsdom                                           |
| E2E                    | Playwright (Chromium in CI)                                                |
| Lint / format          | ESLint 9 (flat config), Prettier                                           |

The production UI is a static SPA (`dist/`). Pathway content is bundled at build time through Vite loaders in `src/integrations/git-content/`; `vite-plugin-precompiled-yaml.ts` converts the YAML to JSON so browsers do not download a YAML parser. Optional AI features use Vercel serverless functions in `api/` with shared handlers in `server/`.

## Architecture

```
content/catalog/     IDs, pathways, steps, resources, discovery & ecosystem maps
content/locales/     Translations (mirror EN structure)
        |
integrations/git-content/   Load, validate references, resolve routes
        |
domain/navigation/          IntentMatcher, PathwayMatcher, guided context
        |
features/                   Home, pathways, discovery, ecosystem exit UI
shared/ui/                  Reusable components

api/ + server/              Optional serverless OpenAI routes (Vercel)
```

Design rules (see [docs/architecture/overview.md](docs/architecture/overview.md)):

- **Domain** holds navigation logic; it does not import React or call external APIs directly.
- **Integrations** load Git content and host AI HTTP adapters; production Discovery calls `/api/interpret` when alias matching is insufficient.
- **Features** are product screens only.

Recommendation order for a direction: published pathway (if mapped) then ordered ecosystem resource IDs, then `direction_pending`.

## Content model (short)

| Concept    | Role                                                                             |
| ---------- | -------------------------------------------------------------------------------- |
| Goal       | Entry on the home page                                                           |
| Intent     | Normalized objective from search or guided answers                               |
| Direction  | Area of ecosystem participation (not a pathway)                                  |
| Role       | Session context (e.g. contribute role), not a user profile                       |
| Pathway    | Sequenced steps with actions and optional step resources                         |
| Resource   | External URL with `publisher`, `publisherType`, `reviewStatus`, `lastReviewedAt` |
| Checkpoint | Optional end-of-pathway reflection (pilot: checklist on Stake ADA only)          |

Catalog files under `content/catalog/ecosystem/` define directions, intent-to-direction maps, direction-to-pathway (0..n), direction-to-resource routes (optional `roleId`, optional `devExperience` for build context), and optional `pathway-checkpoints.yaml`.

## Prerequisites

- Node.js 20+ (22 recommended, matches CI)
- npm 10+

## Quick start

```bash
git clone https://github.com/mwatsimulamo/cardano-pathways.git
cd cardano-pathways
npm install
cp .env.example .env.local   # then add OPENAI_API_KEY if you want live AI locally
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

For local OpenAI features, set in `.env.local`:

```bash
INTERPRET_PROVIDER=openai
OPENAI_API_KEY=sk-...
OPENAI_INTERPRET_MODEL=gpt-5.4-nano   # optional
```

Without these variables, Discovery still works via deterministic alias matching and the guided finder; AI buttons return a graceful fallback.

Production build:

```bash
npm run build
npm run preview
```

E2E tests use a fixture interpreter (no OpenAI key required):

```bash
npm run test:e2e
```

## Deployment (Vercel)

The repo is configured for [Vercel](https://vercel.com) via `vercel.json`:

- **Static app** — `dist/` from `npm run build`
- **API routes** — `api/interpret.ts`, `api/summarize-pathway.ts` (Node serverless, `content/**` included at runtime)

After connecting the GitHub repo, add **Environment Variables** for **Production** (and Preview if needed):

| Variable                 | Purpose                                                 |
| ------------------------ | ------------------------------------------------------- |
| `INTERPRET_PROVIDER`     | Set to `openai` to enable live Discovery interpretation |
| `OPENAI_API_KEY`         | Server-side OpenAI key (never use `VITE_` prefix)       |
| `OPENAI_INTERPRET_MODEL` | Optional model override (default `gpt-5.4-nano`)        |

`.env.local` is not deployed. After changing variables, **Redeploy** from the Vercel dashboard.

Verify after deploy:

- `POST /api/interpret` → `200` with interpretation, or `503 provider_unavailable` if unset
- Stake ADA pathway → **Summarize pathway** and **Before you continue** checkpoint visible when scrolling to the end

## Scripts

| Command                           | Purpose                                                               |
| --------------------------------- | --------------------------------------------------------------------- |
| `npm run dev`                     | Vite dev server (loads `.env.local` for API routes via dev plugin)    |
| `npm run dev:e2e`                 | Vite with `INTERPRET_PROVIDER=fixture` (used by Playwright)           |
| `npm run build`                   | i18n status, `tsc -b`, production bundle                              |
| `npm run preview`                 | Serve `dist/` locally                                                 |
| `npm run test`                    | Vitest (single run)                                                   |
| `npm run test:watch`              | Vitest watch mode                                                     |
| `npm run test:e2e`                | Playwright (`--workers=1` if memory is tight)                         |
| `npm run lint`                    | ESLint                                                                |
| `npm run format` / `format:check` | Prettier                                                              |
| `npm run typecheck:vercel-api`    | Typecheck serverless API graph (Node16 ESM, CI-blocking)              |
| `npm run i18n:status`             | Writes `content/_meta/translation-status.yaml`                        |
| `npm run content:validate`        | Deterministic catalog validation (schemas, references, graph)         |
| `npm run content:status`          | Informational content report (counts, review status, stale resources) |
| `npm run content:check-links`     | Optional external URL check (network-dependent, not CI-blocking)      |
| `npm run interpret:eval`          | Manual OpenAI interpretation evaluation script                        |

CI on `main` (`.github/workflows/ci.yml`) runs i18n status, content validation, lint, **typecheck:vercel-api**, format check, unit tests, build, and E2E.

Before pushing, run at minimum:

```bash
npm run format:check && npm run content:validate && npm run test
```

## Repository layout

```
content/catalog/          Canonical IDs and relationships
content/locales/en|fr/    Translations
content/schemas/          Zod types shared with loaders and APIs
api/                      Vercel serverless entrypoints
server/                   Shared API handlers (interpret, summarize)
src/domain/               Business logic
src/features/             Application UI
src/integrations/         Git content loaders, AI HTTP adapters
tests/e2e/                Playwright specs
docs/                     Architecture and translation notes
```

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) for the contributor journey and links to focused guides under [docs/contributing/](docs/contributing/).

Issues and pull requests are welcome. For translations, see [docs/contributing/translations.md](docs/contributing/translations.md) and [docs/translation.md](docs/translation.md).

## License

[MIT](LICENSE) — Copyright (c) Olivier Mwatsimulamo
