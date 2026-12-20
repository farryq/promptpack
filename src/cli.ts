import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { compileDirectory, createDemoBundle, formatMarkdown } from "./pack.js";

const VERSION = "0.2.0";

function main(): void {
  const args = process.argv.slice(2);
  if (args.includes("-h") || args.includes("--help")) {
    console.log(`promptpack v${VERSION} — Deterministic LLM prompt bundle compiler & checksum locker

Usage:
  promptpack <prompts-dir> [--out prompts.bundle.json] [--max-tokens 4000] [--format json|markdown] [--check]
  promptpack --demo [--format json|markdown]`);
    return;
  }
  if (args.includes("-v") || args.includes("--version")) {
    console.log(VERSION);
    return;
  }

  const getFlag = (name: string): string | undefined => {
    const i = args.indexOf(name);
    return i >= 0 ? args[i + 1] : undefined;
  };

  const fmt = args.includes("--markdown") ? "markdown" : getFlag("--format") ?? "json";
  const maxTokensRaw = getFlag("--max-tokens");
  const maxTokens = maxTokensRaw !== undefined ? Number(maxTokensRaw) : undefined;

  if (args.includes("--demo")) {
    const b = createDemoBundle();
    console.log(fmt === "markdown" ? formatMarkdown(b) : JSON.stringify(b, null, 2));
    return;
  }

  const valued = new Set(["--out", "--format", "--max-tokens"]);
  const dirArg = args.find((a, i) => !a.startsWith("-") && !valued.has(args[i - 1] ?? ""));
  if (!dirArg) {
    console.error("Error: provide <prompts-dir> or --demo");
    process.exit(2);
  }
  const outPath = resolve(getFlag("--out") ?? "prompts.bundle.json");
  const check = args.includes("--check");

  const bundle = compileDirectory(resolve(dirArg));
  if (maxTokens !== undefined && bundle.totalTokens > maxTokens) {
    console.error(`[BUDGET] Bundle tokens (${bundle.totalTokens}) exceed --max-tokens (${maxTokens})`);
    process.exit(1);
  }
  const serialized = JSON.stringify(bundle, null, 2) + "\n";

  if (check) {
    if (!existsSync(outPath)) {
      console.error(`[DRIFT] Bundle missing: ${outPath}`);
      process.exit(1);
    }
    const existing = JSON.parse(readFileSync(outPath, "utf8")) as { digest?: string };
    if (existing.digest !== bundle.digest) {
      console.error(`[DRIFT] Digest mismatch: bundle=${existing.digest} current=${bundle.digest}`);
      process.exit(1);
    }
    console.log(fmt === "markdown" ? formatMarkdown(bundle) : `[OK] Bundle in sync (${bundle.totalPrompts} prompts, ${bundle.totalTokens} tokens, digest=${bundle.digest.slice(0, 12)})`);
    return;
  }

  writeFileSync(outPath, serialized, "utf8");
  console.log(fmt === "markdown" ? formatMarkdown(bundle) : `Packed ${bundle.totalPrompts} prompts (${bundle.totalTokens} approx tokens, digest=${bundle.digest.slice(0, 12)}) -> ${outPath}`);
}

main();
