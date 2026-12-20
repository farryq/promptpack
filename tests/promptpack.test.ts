import { describe, expect, it } from "vitest";
import { buildBundleFromEntries, createDemoBundle } from "../src/index.js";

describe("promptpack", () => {
  it("produces deterministic SHA-256 digests and extracts variables", () => {
    const b1 = createDemoBundle();
    const b2 = buildBundleFromEntries([
      { path: "tasks/summarize.md", content: "Summarize {{topic}} in {{bullets}} bullet points." },
      { path: "system/reviewer.md", content: "You are a concise {{lang}} reviewer. Focus on correctness and security." },
    ]);
    expect(b1.digest).toBe(b2.digest);
    expect(b1.totalPrompts).toBe(2);
    expect(b1.prompts[0].variables).toEqual(["lang"]);
    expect(b1.prompts[1].variables).toEqual(["bullets", "topic"]);
  });
});
