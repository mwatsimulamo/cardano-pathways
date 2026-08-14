# Contributing translations

Translation is one of the **easiest** ways to contribute. You normally work only in `content/locales/` — no React changes required.

## Locale structure

```
content/locales/
  languages.yaml       # Registered languages
  en/                  # Source language (reference)
  fr/                  # Must mirror en/ structure
    ui.json
    goals.yaml
    resources.yaml
    pathways/
    steps/
    ecosystem/
    discovery/
```

**Catalog IDs** live in `content/catalog/` and are language-neutral. Translators provide human-readable copy under `content/locales/{lang}/`.

## Fallback behavior

English (`en`) is the source locale. If a translation key or file is missing, the app falls back to English where configured. Do not change catalog IDs when translating.

## What to translate

| Content                      | Location                                  |
| ---------------------------- | ----------------------------------------- |
| UI strings                   | `content/locales/{lang}/ui.json`          |
| Goal labels                  | `content/locales/{lang}/goals.yaml`       |
| Pathway titles/descriptions  | `content/locales/{lang}/pathways/*.yaml`  |
| Step content                 | `content/locales/{lang}/steps/**/*.md`    |
| Resource titles/descriptions | `content/locales/{lang}/resources.yaml`   |
| Ecosystem labels             | `content/locales/{lang}/ecosystem/*.yaml` |
| Discovery copy               | `content/locales/{lang}/discovery/*.yaml` |

## Translation principle

Preserve **meaning**, not English word order. However, do not silently alter:

- Factual claims
- Pathway objectives
- Resource identity or URLs
- Governance neutrality
- Technical meaning

If a concept has no natural equivalent, keep a widely understood term (e.g. “stake pool”, “DRep”) and explain it briefly on first use.

## Check completeness

```bash
npm run i18n:status
npm run content:validate
```

`i18n:status` writes `content/_meta/translation-status.yaml` listing missing files compared to English.

`content:validate` ensures every **published** pathway has locale files in EN and FR.

## Adding a future language

1. Register the language in `content/locales/languages.yaml`
2. Copy the `content/locales/en/` tree to `content/locales/{code}/`
3. Translate files incrementally
4. Run `npm run i18n:status` until parity is acceptable for your PR scope
5. Label the PR `translation`

Maintainers who do not speak the contributed language should review:

- File parity and key structure
- That URLs and IDs were not changed
- That tone matches [content-style.md](content-style.md)
- Community review from a native speaker when possible

## Translation issues

For coordination (e.g. “I am working on FR for pathway X”), open a [translation issue](https://github.com/mwatsimulamo/cardano-pathways/issues/new?template=translation.yml).

See also [docs/translation.md](../translation.md) for project-specific translation notes.
