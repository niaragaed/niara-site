// The full gate: npm run gate. Everything a commit must pass, on an installed clone.
//
//   NIARA_ENGINE_DIR=/path/to/niara-exchange-engine npm run gate
//
// The engine repository is required. test/exchange/intents.test.ts runs its real verifier on
// the site's orders, and plain `npm test` skips that without it. Nothing is written there. The gate also
// fails if any test was skipped, whatever the reason.
//
// The last step runs the site in Chromium, Firefox and WebKit. What it needs on the machine, once,
// is at the top of scripts/check-browsers.mjs. It builds, serves and cleans up by itself.
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { BUILD_ENV } from "./check-browsers.mjs";

/** What is wrong with NIARA_ENGINE_DIR, or null. */
export function engineProblem(dir) {
  const how = "Set it to a clone of niara-exchange-engine with its dependencies installed (npm ci). It is only read.";
  if (!dir?.trim()) return `NIARA_ENGINE_DIR is not set, so the site's orders cannot be checked against the engine's own verifier. ${how}`;
  for (const needed of ["src/intents/index.ts", "src/chains.ts", "node_modules"]) {
    if (!existsSync(join(dir, needed))) return `NIARA_ENGINE_DIR (${dir}) has no ${needed}. ${how}`;
  }
  return null;
}

/** What is wrong with a vitest JSON report, or null: every test must have run and passed. */
export function reportProblem(report) {
  const { numTotalTests: total, numPassedTests: passed } = report;
  if (total > 0 && passed === total) return null;
  const missing = report.testResults
    .flatMap((file) => file.assertionResults)
    .filter((test) => test.status !== "passed")
    .map((test) => `  ${test.status}: ${test.fullName}`);
  return [`${passed} of ${total} tests passed; none may fail or be skipped.`, ...missing].join("\n");
}

function main() {
  const problem = engineProblem(process.env.NIARA_ENGINE_DIR);
  if (problem) {
    console.error(`GATE: FAIL\n${problem}`);
    return 1;
  }
  const scratch = mkdtempSync(join(tmpdir(), "niara-gate-"));
  const report = join(scratch, "tests.json");
  const steps = [
    ["typecheck"],
    ["lint", "--", "--max-warnings=0"],
    ["test", "--", "--reporter=default", "--reporter=json", `--outputFile.json=${report}`],
    ["build"],
    ["test:csp"],
    ["audit:prod"],
    ["audit:all"],
    ["test:browsers"],
  ];
  const failed = [];
  for (const [name, ...args] of steps) {
    const start = Date.now();
    console.log(`\n=== ${name}`);
    const { status } = spawnSync("npm", ["run", name, ...args], { stdio: "inherit", shell: process.platform === "win32", env: { ...process.env, ...BUILD_ENV } });
    let ok = status === 0;
    if (name === "test") {
      const wrong = existsSync(report) ? reportProblem(JSON.parse(readFileSync(report, "utf8"))) : "vitest wrote no report.";
      if (wrong) console.error(wrong);
      ok &&= !wrong;
    }
    console.log(`=== ${name}: ${ok ? "ok" : "FAILED"}, ${Math.round((Date.now() - start) / 1000)} s`);
    if (!ok) failed.push(name);
  }
  rmSync(scratch, { recursive: true });
  console.log(failed.length === 0 ? "\nGATE: PASS" : `\nGATE: FAIL (${failed.join(", ")})`);
  return failed.length === 0 ? 0 : 1;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) process.exit(main());
