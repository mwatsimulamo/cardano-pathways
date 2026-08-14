# Contributing resources

Resources are **trusted external URLs** with review metadata. They appear on steps or ecosystem routes when they help the user at that moment.

## Core rule

The contributor must explain: **“Why does this resource help the user at this particular point in the pathway or direction?”**

Do not add resources merely because they are Cardano-related.

## Required catalog fields

Add entries in [`content/catalog/resources.yaml`](../../content/catalog/resources.yaml):

| Field            | Purpose                                                   |
| ---------------- | --------------------------------------------------------- |
| `id`             | Stable kebab-case identifier (never rename after publish) |
| `url`            | HTTPS destination only                                    |
| `publisher`      | Human-readable source name                                |
| `publisherType`  | Descriptive, not promotional — see below                  |
| `type`           | e.g. `documentation`, `tool`, `repository`, `governance`  |
| `reviewStatus`   | Review lifecycle state                                    |
| `lastReviewedAt` | ISO date when URL and purpose were verified               |
| `reviewedBy`     | GitHub handle or reviewer identifier                      |
| `sourceNotes`    | Optional maintainer notes                                 |

Localized **title** and **description** (why this link appears) go in:

- `content/locales/en/resources.yaml`
- `content/locales/fr/resources.yaml`

## Linking to steps or directions

**Steps** — add the resource ID to `resourceIds` in the step YAML under `content/catalog/steps/`.

**Ecosystem routes** — add ordered IDs in [`direction-resources.yaml`](../../content/catalog/ecosystem/direction-resources.yaml). Order intentionally: start → understand → explore → connect → act.

One resource ID may appear on multiple steps. Do not duplicate catalog entries for the same URL.

## Resource quality policy

Preferred sources (in order):

1. Primary / official documentation
2. Primary organization or project sources
3. Established community resources that add genuine value

Avoid by default:

- Generic SEO crypto articles
- Referral or affiliate content
- Promotional listings
- Anonymous tutorials without provenance
- Copied documentation
- Abandoned or unmaintained resources
- Unverifiable claims

Community-created resources **are allowed** when they are relevant, trustworthy, and clearly attributed.

Requirements: **relevance + trustworthiness + clear provenance + usefulness**.

## Official status

Do **not** label a resource as official unless supported by evidence.

`publisherType: cardano-organization` is for genuine Cardano ecosystem organizations — not inferred from branding, GitHub mentions, follower counts, or popularity.

Valid `publisherType` values: `cardano-organization`, `ecosystem-project`, `community-initiative`, `individual`.

## Review lifecycle

| `reviewStatus`            | Meaning                                      |
| ------------------------- | -------------------------------------------- |
| `verified-by-maintainers` | URL and purpose reviewed; safe to recommend  |
| `pending-review`          | Proposed but not yet verified by maintainers |
| `archived`                | No longer recommended; kept for history      |

When re-checking a link, update `lastReviewedAt`. Use `archived` if the resource should no longer appear.

**Stale resources**: if `lastReviewedAt` is older than **12 months** (see `REVIEW_STALE_AFTER_MONTHS` in `content-governance-config.ts`), `npm run content:status` flags them as potentially needing review. Staleness is informational — old does not mean wrong.

## URL rules

- **HTTPS only** — `http:`, `javascript:`, `data:`, and other schemes are rejected by `npm run content:validate`
- URLs must be well-formed
- Duplicate URLs across different resource IDs are rejected

## Validation vs link checking

| Check                             | Command                       | CI                     |
| --------------------------------- | ----------------------------- | ---------------------- |
| Structure, HTTPS, IDs, references | `npm run content:validate`    | Yes                    |
| External HTTP availability        | `npm run content:check-links` | No (network-dependent) |

Temporary outages or rate limits must not block merges.

## Resource review checklist

- [ ] URL valid and HTTPS?
- [ ] Publisher identified?
- [ ] `publisherType` appropriate (not falsely “official”)?
- [ ] Purpose clear in locale description?
- [ ] Relevant to this step or direction?
- [ ] Trustworthy enough for this use?
- [ ] Duplicate URL or ID already present?
- [ ] Review metadata complete (`reviewStatus`, `lastReviewedAt`, `reviewedBy`)?
- [ ] EN and FR localization handled?

## Suggesting a resource

Open a [resource suggestion issue](https://github.com/mwatsimulamo/cardano-pathways/issues/new?template=resource-suggestion.yml) or submit a PR with the fields above filled in.

See also [content-style.md](content-style.md) and [review-process.md](review-process.md).
