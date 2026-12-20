import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { compileDirectory, createDemoBundle } from "./pack.js";

const VERSION = "0.1.0";

function main(): void {
  const args = process.argv.slice(2);
  if (args.includes("-h") || args.includes("--help")) {
    console.log(`promptpack v${VERSION} — Deterministic LLM prompt bundle compiler & checksum locker

Usage:
  promptpack <prompts-dir> [--out prompts.bundle.json] [--check]
  promptpack --demo`);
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

  if (args.includes("--demo")) {
    console.log(JSON.stringify(createDemoBundle(), null, 2));
    return;
  }

  const dirArg = args.find((a, i) => !a.startsWith("-") && args[i - 1] !== "--out");
  if (!dirArg) {
    console.error("Error: provide <prompts-dir> or --demo");
    process.exit(2);
  }
  const outPath = resolve(getFlag("--out") ?? "prompts.bundle.json");
  const check = args.includes("--check");

  const bundle = compileDirectory(resolve(dirArg));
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
    console.log(`[OK] Bundle in sync (${bundle.totalPrompts} prompts, ${bundle.totalTokens} tokens, digest=${bundle.digest.slice(0, 12)})`);
    return;
  }

  writeFileSync(outPath, serialized, "utf8");
  console.log(`Packed ${bundle.totalPrompts} prompts (${bundle.totalTokens} approx tokens, digest=${bundle.digest.slice(0, 12)}) -> ${outPath}`);
}

main();
