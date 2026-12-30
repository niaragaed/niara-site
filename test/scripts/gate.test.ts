import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { engineProblem, reportProblem } from "../../scripts/gate.mjs";

const dir = mkdtempSync(join(tmpdir(), "gate-test-"));
afterAll(() => rmSync(dir, { recursive: true }));

describe("the full gate", () => {
  it("refuses to start without the engine repository, and says what to do", () => {
    for (const missing of [undefined, "", " "]) expect(engineProblem(missing)).toMatch(/NIARA_ENGINE_DIR is not set.*Set it to a clone/);
    expect(engineProblem(dir)).toMatch(/has no src\/intents\/index\.ts/);
    mkdirSync(join(dir, "src/intents"), { recursive: true });
    for (const file of ["src/intents/index.ts", "src/chains.ts"]) writeFileSync(join(dir, file), "");
    expect(engineProblem(dir)).toMatch(/has no node_modules/);
    mkdirSync(join(dir, "node_modules"));
    expect(engineProblem(dir)).toBeNull();
  });

  it("fails on a skipped test, and names it", () => {
    const report = (...statuses: string[]) => ({
      numTotalTests: statuses.length,
      numPassedTests: statuses.filter((s) => s === "passed").length,
      testResults: [{ assertionResults: statuses.map((status, i) => ({ status, fullName: `test ${i}` })) }],
    });
    expect(reportProblem(report("passed", "passed"))).toBeNull();
    expect(reportProblem(report("passed", "skipped"))).toContain("skipped: test 1");
    expect(reportProblem(report("failed"))).toContain("failed: test 0");
    expect(reportProblem(report())).not.toBeNull();
  });
});
