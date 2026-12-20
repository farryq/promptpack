import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

export interface PromptEntry {
  id: string;
  path: string;
  sha256: string;
  approxTokens: number;
  variables: string[];
  content: string;
}

export interface PromptBundle {
  version: 1;
  digest: string;
  totalPrompts: number;
  totalTokens: number;
  prompts: PromptEntry[];
}

const VAR_RE = /\{\{\s*([a-zA-Z_][a-zA-Z0-9_.-]*)\s*\}\}/g;
const ALLOWED_EXT = new Set([".md", ".txt", ".prompt"]);

function sha256(text: string): string {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

function estimateTokens(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(0, Math.round(words * 1.33));
}

function extractVars(text: string): string[] {
  const out = new Set<string>();
  VAR_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = VAR_RE.exec(text)) !== null) out.add(m[1]);
  return [...out].sort();
}

function walk(dir: string, root: string, files: string[]): void {
  for (const name of readdirSync(dir).sort()) {
    if (name.startsWith(".") || name === "node_modules") continue;
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) {
      walk(full, root, files);
    } else {
      const dot = name.lastIndexOf(".");
      const ext = dot >= 0 ? name.slice(dot).toLowerCase() : "";
      if (ALLOWED_EXT.has(ext)) files.push(relative(root, full).replace(/\\/g, "/"));
    }
  }
}

export function buildBundleFromEntries(items: Array<{ path: string; content: string }>): PromptBundle {
  const sorted = [...items].sort((a, b) => a.path.localeCompare(b.path));
  const prompts: PromptEntry[] = sorted.map(({ path, content }) => {
    const normalized = content.replace(/\r\n/g, "\n");
    const id = path.replace(/\.(md|txt|prompt)$/i, "").replace(/\//g, ".");
    return {
      id,
      path,
      sha256: sha256(normalized),
      approxTokens: estimateTokens(normalized),
      variables: extractVars(normalized),
      content: normalized,
    };
  });

  const totalTokens = prompts.reduce((acc, p) => acc + p.approxTokens, 0);
  const digest = sha256(prompts.map((p) => `${p.id}:${p.sha256}`).join("\n"));

  return {
    version: 1,
    digest,
    totalPrompts: prompts.length,
    totalTokens,
    prompts,
  };
}

export function compileDirectory(dir: string): PromptBundle {
  const files: string[] = [];
  walk(dir, dir, files);
  const items = files.map((rel) => ({
    path: rel,
    content: readFileSync(join(dir, rel), "utf8"),
  }));
  return buildBundleFromEntries(items);
}

export function createDemoBundle(): PromptBundle {
  return buildBundleFromEntries([
    { path: "system/reviewer.md", content: "You are a concise {{lang}} reviewer. Focus on correctness and security." },
    { path: "tasks/summarize.md", content: "Summarize {{topic}} in {{bullets}} bullet points." },
  ]);
}

export function formatMarkdown(bundle: PromptBundle): string {
  const lines = [
    `## promptpack Manifest (\`${bundle.digest.slice(0, 12)}\`)`,
    "",
    `| Prompts | Total Tokens | Digest |`,
    `| ---: | ---: | :--- |`,
    `| ${bundle.totalPrompts} | ${bundle.totalTokens} | \`${bundle.digest.slice(0, 16)}\` |`,
    "",
    "| ID | Tokens | Variables | SHA-256 |",
    "| :--- | ---: | :--- | :--- |",
    ...bundle.prompts.map(
      (p) => `| \`${p.id}\` | ${p.approxTokens} | ${p.variables.length ? p.variables.map((v) => `\`${v}\``).join(", ") : "—"} | \`${p.sha256.slice(0, 12)}\` |`
    ),
  ];
  return lines.join("\n");
}
