# @farryq/promptpack

[![npm version](https://img.shields.io/npm/v/@farryq/promptpack.svg)](https://www.npmjs.com/package/@farryq/promptpack)
[![CI](https://github.com/farryq/promptpack/actions/workflows/ci.yml/badge.svg)](https://github.com/farryq/promptpack/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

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

## Related Tools

- [`@farryq/promptvar`](https://github.com/farryq/promptvar) — Prompt template variable contract checker & renderer
- [`@farryq/promptdiff`](https://github.com/farryq/promptdiff) — Semantic prompt template diff & guardrail checker
- [`@farryq/promptlint`](https://github.com/farryq/promptlint) — Static analyzer for LLM prompt templates

## License

MIT © farryq
