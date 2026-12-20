# @farryq/promptpack

Zero-dependency LLM prompt bundle compiler & SHA-256 checksum locker. Packs `.md`/`.txt`/`.prompt` directories into deterministic JSON bundles with token counts, variable manifests & CI drift checks.

## Quick Start

```bash
npx @farryq/promptpack --demo
npx @farryq/promptpack prompts/ --out prompts.bundle.json
npx @farryq/promptpack prompts/ --out prompts.bundle.json --check
```

## GitHub Actions

```yaml
- uses: farryq/promptpack@v0.1.0
  with:
    dir: prompts
    bundle: prompts.bundle.json
```

## License

MIT © farryq
