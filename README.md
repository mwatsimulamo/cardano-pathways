# Cardano Pathways

Open-source web application that maps user goals and intents to curated **pathways** and verified **ecosystem resources** across Cardano. Content lives in Git; recommendations are deterministic (no account, no live CMS).

This is an independent community project. It is not an official Cardano Foundation product.

## What it does today

- **Foundation pathway** — _Explore Cardano_: stepped introduction with trusted external resources per step.
- **Discovery** — free-text intent matching, guided orientation (familiarity, achievement, contextual roles), and a single recommendation engine (`PathwayMatcher`).
- **Ecosystem directions** — eight participation areas (learn, use, build, govern, create, run, contribute, connect) with ordered resource routes or honest pending states when content is not yet reviewed.
- **Localization** — English and French via `content/locales/`; UI strings and editorial content are separated from catalog IDs.

Official Cardano sites (documentation, developer portal, GovTool, forum, and similar) are linked as catalog **resources** with publisher metadata and review fields. The app does not replace those sources; it routes people to them in context.

## Tech stack

| Area                   | Choice                                                     |
| ---------------------- | ---------------------------------------------------------- |
| Runtime                | Node.js 22 (CI); ES modules                                |
| UI                     | React 19, React Router 7                                   |
| Build                  | Vite 6, TypeScript 5.8                                     |
| Styling                | Tailwind CSS 4 (`@tailwindcss/vite`)                       |
| i18n                   | i18next, react-i18next                                     |
| Content parsing        | YAML (`yaml`), Zod schemas in `content/schemas/content.ts` |
| Unit / component tests | Vitest 3, Testing Library, jsdom                           |
| E2E                    | Playwright (Chromium in CI)                                |
| Lint / format          | ESLint 9 (flat config), Prettier                           |

There is no backend in this repository: the production build is a static SPA. Content is bundled at build time through Vite `import.meta.glob` loaders in `src/integrations/git-content/`.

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
```

Design rules (see [docs/architecture/overview.md](docs/architecture/overview.md)):

- **Domain** holds navigation logic; it does not import React or call external APIs directly.
- **Integrations** load Git content and host optional AI provider adapters (`NoOpAIProvider` today).
- **Features** are product screens only.

Recommendation order for a direction: published pathway (if mapped) then ordered ecosystem resource IDs, then `direction_pending`.

## Content model (short)

| Concept   | Role                                                                             |
| --------- | -------------------------------------------------------------------------------- |
| Goal      | Entry on the home page                                                           |
| Intent    | Normalized objective from search or guided answers                               |
| Direction | Area of ecosystem participation (not a pathway)                                  |
| Role      | Session context (e.g. contribute role), not a user profile                       |
| Pathway   | Sequenced steps with actions and optional step resources                         |
| Resource  | External URL with `publisher`, `publisherType`, `reviewStatus`, `lastReviewedAt` |

Catalog files under `content/catalog/ecosystem/` define directions, intent-to-direction maps, direction-to-pathway (0..n), and direction-to-resource routes (optional `roleId`, optional `devExperience` for build context).

## Prerequisites

- Node.js 20+ (22 recommended, matches CI)
- npm 10+

## Quick start

```bash
git clone https://github.com/mwatsimulamo/cardano-pathways.git
cd cardano-pathways
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

Production build:

```bash
npm run build
npm run preview
```

## Scripts

| Command                           | Purpose                                                               |
| --------------------------------- | --------------------------------------------------------------------- |
| `npm run dev`                     | Vite dev server                                                       |
| `npm run build`                   | i18n status, `tsc -b`, production bundle                              |
| `npm run preview`                 | Serve `dist/` locally                                                 |
| `npm run test`                    | Vitest (single run)                                                   |
| `npm run test:watch`              | Vitest watch mode                                                     |
| `npm run test:e2e`                | Playwright (`--workers=1` if memory is tight)                         |
| `npm run lint`                    | ESLint                                                                |
| `npm run format` / `format:check` | Prettier                                                              |
| `npm run i18n:status`             | Writes `content/_meta/translation-status.yaml`                        |
| `npm run content:validate`        | Deterministic catalog validation (schemas, references, graph)         |
| `npm run content:status`          | Informational content report (counts, review status, stale resources) |
| `npm run content:check-links`     | Optional external URL check (network-dependent, not CI-blocking)      |

CI on `main` (`.github/workflows/ci.yml`) runs i18n status, **content validation**, lint, format check, unit tests, build, and E2E.

## Repository layout

```
content/catalog/          Canonical IDs and relationships
content/locales/en|fr/    Translations
content/schemas/          Zod types shared with loaders
src/domain/               Business logic
src/features/             Application UI
src/integrations/         Git content, repositories, AI stubs
tests/e2e/                Playwright specs
docs/                     Architecture and translation notes
```

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) for the contributor journey and links to focused guides under [docs/contributing/](docs/contributing/).

Issues and pull requests are welcome. For translations, see [docs/contributing/translations.md](docs/contributing/translations.md) and [docs/translation.md](docs/translation.md).

## License

[MIT](LICENSE) — Copyright (c) Olivier Mwatsimulamo
