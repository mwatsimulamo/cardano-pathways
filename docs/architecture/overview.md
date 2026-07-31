# Architecture overview

Cardano Pathways is a React SPA that loads curated content from Git and presents actionable navigation pathways.

## Layers

```
content/catalog + content/locales   # Source of truth (Git)
        |
integrations/git-content          # Loaders
        |
domain/navigation                   # Intent matching, recommendations
        |
features/                           # UI (home, pathways)
        |
shared/ui                           # Design system components
```

## Key boundaries

| Layer | Responsibility |
|-------|----------------|
| `content/catalog/` | IDs, relationships, URLs, review metadata |
| `content/locales/` | All translatable strings |
| `domain/` | Business logic without UI or external providers |
| `integrations/` | Git content loaders, AI providers, repositories |
| `features/` | Product UI only |

## Trust model

Resources display three independent attributes:

- **Publisher** — who maintains the resource
- **Publisher type** — classification (not endorsement)
- **Review status** — how Cardano Pathways verified the entry

Cardano Pathways never labels resources as "Official".

## Internationalization

Translators work exclusively in `content/locales/{lang}/`. The CI translation status script compares each locale against English.

## AI (future)

- Deterministic navigation in `domain/navigation/`
- LLM adapters in `integrations/ai-providers/`
- Product works fully without AI via `NoOpAIProvider`

## Events and opportunities (future)

Repository interfaces in `domain/` with Git implementations in `integrations/repositories/`. Storage can change without UI modifications.
