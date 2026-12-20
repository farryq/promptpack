import { describe, expect, it } from "vitest";
import { createDemoBundle, formatMarkdown } from "../src/index.js";

describe("promptpack v0.2.0", () => {
  it("formats a Markdown prompt manifest table", () => {
    const md = formatMarkdown(createDemoBundle());
    expect(md).toContain("| ID | Tokens | Variables | SHA-256 |");
    expect(md).toContain("`system.reviewer`");
  });
});
