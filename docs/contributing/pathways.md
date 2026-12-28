# Contributing pathways

A pathway is structured guidance for a **clear user objective**. A topic does not automatically deserve a pathway — prefer an [ecosystem route](../architecture/overview.md) when a short ordered resource list is enough.

## When to propose a pathway

Propose a pathway when structured steps add meaningful value: the user needs orientation, sequencing, and verified resources to reach a defined outcome.

Prefer an **ecosystem route** (`content/catalog/ecosystem/direction-resources.yaml`) when:

- The journey is mainly “read these official docs in order”
- There is no distinct step-by-step learner journey
- Example: _Build a Cardano dApp_ remains a developer-portal curriculum route, not a full pathway

## Before implementation — answer these questions

1. What user objective does this pathway solve?
2. Who is it for?
3. Why is structured guidance necessary?
4. What should the user be able to do or understand afterward?
5. What verified resources support the journey?
6. Where should the user go next?

Open a [pathway proposal issue](https://github.com/mwatsimulamo/cardano-pathways/issues/new?template=pathway-proposal.yml) for significant new pathways. Small improvements to existing pathways can go directly to a PR.

## Recommended workflow

```
Issue / proposal (significant pathways)
        ↓
Discussion and scope acceptance
        ↓
Content PR (catalog + locales)
        ↓
npm run content:validate
        ↓
Maintainer review (pathway checklist)
        ↓
Merge
```

## Files to create or update

| Area                         | Location                                             |
| ---------------------------- | ---------------------------------------------------- |
| Pathway catalog              | `content/catalog/pathways/{pathway-id}.yaml`         |
| Steps                        | `content/catalog/steps/{pathway-id}/*.yaml`          |
| Step Markdown                | `content/locales/{en,fr}/steps/{pathway-id}/*.md`    |
| Pathway metadata             | `content/locales/{en,fr}/pathways/{pathway-id}.yaml` |
| Direction / intent mapping   | `direction-pathways.yaml`, `intent-pathways.yaml`    |
| Exit / next steps            | `content/catalog/ecosystem/pathway-outcomes.yaml`    |
| Entry rules (specialization) | `pathway-entry-rules.yaml`                           |
| In-pathway tracks            | `pathway-specializations.yaml`                       |
| Home goal (optional)         | `content/catalog/goals.yaml` + locale goals          |

## Catalog conventions

- **Stable ID**: kebab-case, never renamed after publish (`stake-ada`, not `staking-pathway-v2`)
- **Slug**: usually matches ID; used in URLs (`/pathways/stake-ada/...`)
- **kind**: `foundation`, `action`, or `specialization`
- **status**: `published` only when EN/FR and graph requirements are complete
- **prerequisites**: guidance only — never block entry in code
- **entryPoints**: `default` plus optional `devExperience:*` conditions

## Step resources

Steps declare **resource IDs only**. URLs and trust metadata live in `content/catalog/resources.yaml`.

```yaml
id: delegation-fundamentals
pathwayId: stake-ada
resourceIds:
  - docs-cardano-staking
nextStepId: choose-delegation-approach
```

Attach resources only where they help **that step**. Reuse IDs across steps; do not duplicate catalog entries.

## Pathway outcomes

Every published pathway needs a meaningful exit in `pathway-outcomes.yaml`:

```yaml
outcomes:
  - pathwayId: stake-ada
    suggestedPathwayIds: []
    suggestedDirectionIds: [govern, learn]
    ecosystemFallbackDirectionId: use
```

Add localized copy under `content/locales/{en,fr}/ecosystem/pathway-outcomes.yaml`.

## Localization

Required locales today: **English and French**. Each published pathway needs matching files under both `content/locales/en/` and `content/locales/fr/`.

Run `npm run i18n:status` and `npm run content:validate` before opening a PR.

## Validation

`npm run content:validate` checks:

- Zod schemas for catalog files
- Unique pathway and resource IDs
- Step → resource references
- Direction routes and outcomes
- Pathway graph integrity (cycles, unknown IDs)
- Published pathway locale presence

Fix errors using the message path and ID — e.g. `Pathway 'stake-ada' references unknown resource 'xyz' in step 'evaluate-pools'`.

## Pathway review checklist

Before merge, reviewers should confirm:

| Criterion        | Question                                           |
| ---------------- | -------------------------------------------------- |
| **Purpose**      | Does the pathway solve a clear user objective?     |
| **Audience**     | Is the target user clear?                          |
| **Structure**    | Are steps meaningfully ordered?                    |
| **Action**       | Does the user understand what to do at each step?  |
| **Resources**    | Are resources relevant and verified?               |
| **Neutrality**   | Is content educational, not promotional?           |
| **Outcome**      | Is `expectedOutcome` / pathway outcome meaningful? |
| **Next step**    | Does the pathway avoid a dead end?                 |
| **Duplication**  | Does an existing pathway already cover this?       |
| **Localization** | Are EN and FR complete?                            |
| **Graph**        | Are relationships valid?                           |

If major criteria fail, do not publish yet.

## Cross-direction routing

Pathways are **canonical** — one ID per topic. Multiple directions or intents may map to the same pathway via `direction-pathways.yaml` and `intent-pathways.yaml`. Use `pathway-entry-rules.yaml` for deterministic specialization entry (no scoring).

See also [resources.md](resources.md), [content-style.md](content-style.md), and [review-process.md](review-process.md).

## Writing the text of a step

Use **Stake ADA** as the model (`content/locales/<locale>/steps/stake-ada`). Each step:

- Answers one question a beginner has, starting with the answer.
- Explains a term the first time it appears, in the same sentence.
- Uses short paragraphs, and a list when there are several points or an order to follow.
- Ends with an `action` the reader can really do. "Read this page" is not an action.
- Links one or two resources that help at that exact moment, not a general list.

Three kinds of Markdown are supported in step texts: `**bold**`, lists (`- ` or `1. `), and `> ` for a safety warning.

## Explorations: the optional quiz

The text is what readers see first. A pathway can also offer an exploration: an optional quiz placed after the text, which readers can start or skip. Each stop asks one question the reader really has. They guess, try a small scene, then keep one sentence in their notebook.

| File                                                      | Content                                     |
| --------------------------------------------------------- | ------------------------------------------- |
| `content/catalog/explorations/<pathway-id>.yaml`          | Stops, their scene, options and final links |
| `content/locales/<locale>/explorations/<pathway-id>.yaml` | Questions, replies, scene texts and notes   |

When writing one:

- Ask what a beginner would ask, in the first person: "If I delegate my ADA, where does it go?"
- Explain every answer, including the wrong ones, without judging.
- Keep one idea per stop, and a note the reader could repeat to a friend.
- Check facts against an official page and note the date in the catalog file.
- Never ask for a wallet connection, a recovery phrase or real funds.

Scenes are React components in `src/features/explorations/scenes`. The texts each scene needs are listed in `content/schemas/exploration.ts`, and `npm run content:validate` reports any that are missing.
