# Translation guide

Cardano Pathways separates language-neutral structure from translatable content.

## Where to translate

All translatable files live under `content/locales/{language}/` and mirror the English structure in `content/locales/en/`.

| Content type | Path pattern                               |
| ------------ | ------------------------------------------ |
| UI copy      | `locales/{lang}/ui.json`                   |
| Goals        | `locales/{lang}/goals.yaml`                |
| Pathways     | `locales/{lang}/pathways/{slug}.yaml`      |
| Steps        | `locales/{lang}/steps/{pathway}/{step}.md` |
| Resources    | `locales/{lang}/resources.yaml`            |

## Adding a new language

Contributors can add a language without changing application code.

1. Register the language in `content/locales/languages.yaml`:

```yaml
- code: es
  nativeLabel: Español
```

2. Create the folder `content/locales/es/` by mirroring `content/locales/en/`.

3. Add at minimum `content/locales/es/ui.json` so the interface appears in the language selector.

4. Translate content files progressively. Missing files fall back to English until translated.

5. Run `npm run i18n:status` to see what remains to translate.

6. Submit a pull request labeled `translation`.

The language selector reads from `languages.yaml` and loads UI copy from each locale folder automatically.

## Finding missing translations

```bash
npm run i18n:status
```

This generates `content/_meta/translation-status.yaml` listing complete and missing files per registered language.

## Workflow

1. Check translation status report.
2. Copy the English file structure if creating a new translation.
3. Translate content only. Do not change IDs or slugs in catalog files.
4. Submit a PR labeled `translation`.
5. Request review from a native speaker.

## Source language

English (`en`) is the source language. All new content must be added in English first, then translated.
