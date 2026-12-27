// Claims about custody and decentralization that are false for Niara (see "The project" in
// CLAUDE.md). Reads every string and JSX text of src/, wherever it is written, so a claim
// typed straight into a page fails too. Comments are not copy and are not read.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { en } from "@/lib/i18n/en";

const FALSE_CLAIMS: readonly RegExp[] = [
  /\b1\s?:\s?1\b|\bone[- ]to[- ]one\b/i,
  /\bback(ed|ing)\b|\blastr(o|ead[oa])\b/i,
  // Self-custody is the only custody there is.
  /(?<!self[- ])\bcustod(y|ian|ial)/i,
  /(?<!auto)cust[óo]dia\b/i,
  /decentrali[sz]|descentraliz/i,
  /\btrustless\b|\b(fully|entirely|100%) on[- ]?chain\b|totalmente on[- ]?chain/i,
];
const claimIn = (text: string) => FALSE_CLAIMS.find((claim) => claim.test(text));

/** Every string literal, template piece and JSX text of a source file. */
function copyOf(file: string, source: string): string[] {
  const found: string[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isStringLiteralLike(node) || ts.isJsxText(node) || ts.isTemplateHead(node) || ts.isTemplateMiddleOrTemplateTail(node)) {
      found.push(node.text.replace(/\s+/g, " ").trim());
    }
    ts.forEachChild(node, visit);
  };
  visit(ts.createSourceFile(file, source, ts.ScriptTarget.Latest, false, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS));
  return found.filter(Boolean);
}

// Read before the tests start: a slow disk must not count against a test's time limit.
const src = fileURLToPath(new URL("../../src", import.meta.url));
const files = readdirSync(src, { recursive: true, encoding: "utf8" })
  .filter((file) => /\.tsx?$/.test(file))
  .map((file) => ({ file, source: readFileSync(join(src, file), "utf8") }));

describe("the site's copy", () => {
  it("claims no 1:1 backing, custody or decentralization anywhere", () => {
    const claims = files.flatMap(({ file, source }) =>
      copyOf(file, source).filter(claimIn).map((text) => `${file}: ${text}`),
    );
    expect(claims).toEqual([]);
  });

  it("says in the docs what Niara is and whom the user trusts", () => {
    const docs = JSON.stringify(en.docs);
    for (const fact of [/self-custody exchange/, /Direct listing of businesses and companies/, /approves every listing/, /from its own wallet/, /off-chain/, /settles? on-chain/, /trusted party/, /approves the listing/, /test networks/]) {
      expect(docs).toMatch(fact);
    }
  });
});

describe("the check itself", () => {
  it("catches the sentences this site used to have", () => {
    for (const text of [
      "with 1:1 backing under regulated custody",
      "on a decentralized exchange",
      "Niara — decentralized global exchange infrastructure",
      "Issuance of the backed token",
      "The asset is placed under custody.",
      "uma exchange descentralizada, com lastro e custódia regulada",
      "Trustless and fully on-chain",
    ]) {
      expect(claimIn(text), text).toBeDefined();
    }
  });

  it("lets the true ones pass", () => {
    for (const text of ["Exchange with self-custody", "autocustódia", "matched off-chain, settled on-chain", "20% of that fee back"]) {
      expect(claimIn(text), text).toBeUndefined();
    }
  });

  it("reads strings, templates and JSX text, and skips comments", () => {
    const source = 'const a = "one"; // decentralized\nconst b = `two ${a} three`; export const C = () => <p title="four">five {a}</p>;';
    expect(copyOf("x.tsx", source)).toEqual(["one", "two", "three", "four", "five"]);
    expect(files.length).toBeGreaterThan(100);
  });
});
