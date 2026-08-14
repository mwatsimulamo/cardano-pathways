# Review process

Human review remains required before community content becomes published content. Automation **verifies and reports**; it does not rewrite or publish content.

## Lifecycle

```
Community need
      ↓
Contribution (branch)
      ↓
Pull Request
      ↓
Automated validation (CI)
      ↓
Human review
      ↓
Merge
      ↓
Published content (next deployment)
```

## What CI checks (deterministic)

On every PR to `main`, CI runs:

| Step                            | Purpose                                                           |
| ------------------------------- | ----------------------------------------------------------------- |
| `npm run i18n:status`           | Translation file parity                                           |
| `npm run content:validate`      | Schemas, unique IDs, references, graph, published pathway locales |
| `npm run lint` / `format:check` | Code style                                                        |
| `npm run test`                  | Unit and integration tests                                        |
| `npm run build`                 | TypeScript and production bundle                                  |
| `npm run test:e2e`              | User-facing flows                                                 |

`content:validate` composes existing validators — it does not duplicate them. Failures should name the **file, ID, or reference** when possible.

## What CI does not block on

- External URL HTTP availability (use `npm run content:check-links` locally or in a scheduled job)
- Resources flagged as potentially stale by age alone
- Subjective editorial quality (human review)

## Contribution risk levels

| Risk   | Examples                                       | Expected process                 |
| ------ | ---------------------------------------------- | -------------------------------- |
| Low    | Typo, translation fix, metadata date update    | Direct PR                        |
| Medium | New resource, pathway improvement, graph tweak | PR + checklist review            |
| High   | New canonical pathway                          | Proposal issue → discussion → PR |

## Review ownership

**Maintainers** review architecture, content integrity, graph relationships, and source quality.

**Language reviewers** may focus on translation accuracy and locale completeness.

**Subject contributors** can help verify technical or ecosystem-specific accuracy.

No fixed committee — ownership is flexible and documented at repository level.

## Recommended PR labels (manual)

Maintainers may use labels such as: `content`, `pathway`, `resource`, `translation`, `documentation`. Labels are not configured by application code.

## Review checklists

- **Pathways**: see [pathways.md](pathways.md#pathway-review-checklist)
- **Resources**: see [resources.md](resources.md#resource-review-checklist)
- **Translations**: file parity, meaning preserved, neutrality — [translations.md](translations.md)

## Reporting problems

- **Outdated or broken content**: [outdated content issue](https://github.com/mwatsimulamo/cardano-pathways/issues/new?template=outdated-content.yml)
- **Security concerns**: follow GitHub security advisory process for the repository

## CODEOWNERS

`.github/CODEOWNERS` is not configured yet. When maintainer teams are established, CODEOWNERS can route reviews automatically. Until then, any maintainer may review.

## Security and untrusted input

Treat PR content as untrusted until merged:

- Catalog URLs must be HTTPS
- Invalid references and schemas fail validation
- Markdown is rendered without arbitrary HTML execution

Reviewers should still spot-check new external destinations.
