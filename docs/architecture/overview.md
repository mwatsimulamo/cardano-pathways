# Architecture overview

Cardano Pathways is a React SPA that loads curated content from Git and presents actionable navigation pathways.

## Layers

```
content/catalog + content/locales   # Source of truth (Git)
        |
integrations/git-content          # Loaders + validation
        |
domain/navigation                   # Intent matching, recommendations
        |
features/                           # UI (home, pathways)
        |
shared/ui                           # Design system components
```

## Navigation model (Sprint 4)

User journeys resolve in this order:

```
Goal / Intent
    → Context (familiarity, role, devExperience)
    → Direction
    → Published pathway (+ conditional entry step)
    → Steps (each with step-level resources)
    → Pathway outcome (next pathway / direction / ecosystem)
    → Ecosystem route (fallback when no pathway fits)
    → Pending (honest gap)
```

### Concept boundaries

| Concept             | Meaning                                                                 |
| ------------------- | ----------------------------------------------------------------------- |
| **Direction**       | Area of ecosystem participation (Use, Build, Govern, …). Not a pathway. |
| **Pathway**         | Structured journey with steps (`foundation` or `action`).               |
| **Step**            | One learning or action objective inside a pathway.                      |
| **Resource**        | Trusted external URL attached to a step or direction route.             |
| **Pathway outcome** | Git-defined exit: suggested pathways, directions, ecosystem fallback.   |
| **Intent**          | Interpreted objective from discovery text or guided answers.            |
| **Role**            | Session-only contextual filter (not a user profile).                    |

Direction ≠ Pathway. Resource ≠ Pathway. Pathway outcome ≠ completion badge.

### Action pathways

- **Explore Cardano** remains the foundation pathway (`kind: foundation`).
- **Action pathways** (`kind: action`) follow directions such as Use, Build, and Govern.
- One pathway may define multiple **entry points** with optional `condition` (e.g. `devExperience:web2`).
- **Pathway → pathway** navigation is declared in `pathway-outcomes.yaml`, not hardcoded in React.

### Recommendation rules

`PathwayMatcher` prefers a published pathway when:

- The user completed the foundation pathway, **or**
- Familiarity is `basic`, `user`, or `contributor`

Prerequisites are guidance only — they never block direct pathway access.

## Discovery modes (Sprint 6)

Cardano Pathways supports two entry modes into the same canonical pathway graph:

| Mode                 | Entry                                  | Resolution                                       |
| -------------------- | -------------------------------------- | ------------------------------------------------ |
| **Guided Discovery** | Homepage intent search / Guided Finder | `PathwayMatcher` + session context               |
| **Pathway Library**  | `/pathways` browse, search, filter     | Direct pathway selection (no fabricated context) |

Both modes render the same `PathwayPage` routes. The library is fully catalog-driven via `contentRepository.getPathwayLibraryEntries()` — no hardcoded pathway arrays in React.

### Pathway Library

- Route: `/pathways`
- Lists every `status: published` pathway from the catalog
- Search is deterministic over localized title, description, `expectedOutcome`, kind labels, and direction labels (EN/FR)
- Filters derive from published pathways (`foundation` kind + directions that currently have pathways)
- Ordering: `foundation` → `action` → `specialization`, then stable order from `direction-pathways.yaml`
- Library links use the pathway default entry step (no session context)
- Contextual entry from Guided Finder remains when session context exists and the user opens a pathway without an explicit step in the URL

### Making a pathway discoverable

1. Publish catalog + locale content and steps
2. Map it in `direction-pathways.yaml` and/or `intent-pathways.yaml` when recommendations should find it
3. Add a pathway outcome so the journey does not dead-end
4. Pass graph validation

No edits to `PathwaysLibraryPage.tsx` are required for listing.

Otherwise, action pathways defer to Explore Cardano (via `intent_only`) or ecosystem routes.

## Key boundaries

| Layer              | Responsibility                                  |
| ------------------ | ----------------------------------------------- |
| `content/catalog/` | IDs, relationships, URLs, review metadata       |
| `content/locales/` | All translatable strings                        |
| `domain/`          | Business logic without UI or external providers |
| `integrations/`    | Git content loaders, AI providers, repositories |
| `features/`        | Product UI only                                 |

## Pathway reading experience (Stake ADA pilot)

Published pathways still use `/pathways/:slug/:stepId` routes, but **Stake ADA** is the pilot for continuous reading:

```
Overview → all steps (scroll) → verified resources → optional checkpoint → completion → where next
```

- Sidebar / mobile nav for step anchors and deep links
- Step resources inline; aggregated verified resources near the end
- **Optional checkpoint** — content in `content/catalog/ecosystem/pathway-checkpoints.yaml` + locale copy under `content/locales/{lang}/ecosystem/pathway-checkpoints.yaml`
- Pilot type implemented: `checklist` (reflection only; no score, pass/fail, or blocking)
- Future types reserved in catalog schema: `knowledgeCheck`, `tryIt` (not implemented yet)

Other pathways keep the existing step-by-step URL model until migrated individually.

## Optional AI (Discovery + pathway summary)

When `INTERPRET_PROVIDER=openai` and `OPENAI_API_KEY` are set (locally via `.env.local`, on Vercel via project env vars):

| Route                         | Purpose                                                  |
| ----------------------------- | -------------------------------------------------------- |
| `POST /api/interpret`         | Structured natural-language interpretation for Discovery |
| `POST /api/summarize-pathway` | Short pathway overview from catalog source text          |

Flow:

1. High-confidence **alias match** in `content/catalog/discovery/aliases.yaml` (deterministic, no API call)
2. Otherwise **HTTP** to `/api/interpret` (OpenAI structured output)
3. On provider failure → explicit fallback UI (guided finder, aliases); no silent fake AI

Implementation:

- Handlers: `server/interpretation/`, `server/summarization/`
- Vercel entrypoints: `api/interpret.ts`, `api/summarize-pathway.ts`
- Client adapters: `src/integrations/ai-providers/`
- E2E / CI: `INTERPRET_PROVIDER=fixture` via `npm run dev:e2e` (deterministic patterns in `server/interpretation/fixture-interpreter.ts`)

Without configuration, the product remains fully usable; AI features degrade gracefully.

## Ecosystem catalog files

Under `content/catalog/ecosystem/`:

- `directions.yaml` — stable direction IDs
- `direction-pathways.yaml` — direction → published pathway IDs
- `direction-resources.yaml` — ecosystem fallback routes (ordered resource IDs)
- `pathway-outcomes.yaml` — pathway exit graph (suggested pathways, directions, fallback)
- `pathway-entry-rules.yaml` — deterministic pathway recommendation conditions
- `pathway-checkpoints.yaml` — optional end-of-pathway reflection definitions (pilot)
- `pathway-specializations.yaml` — in-pathway specialization track choices
- `intent-direction.yaml` — intent → direction
- `role-options.yaml` — contextual answers → role IDs

## Trust model

Resources display three independent attributes:

- **Publisher** — who maintains the resource
- **Publisher type** — classification (not endorsement)
- **Review status** — how Cardano Pathways verified the entry

Cardano Pathways never labels resources as "Official".

## Internationalization

Translators work exclusively in `content/locales/{lang}/`. The CI translation status script compares each locale against English.

## Events and opportunities (future)

Repository interfaces in `domain/` with Git implementations in `integrations/repositories/`. Storage can change without UI modifications.
