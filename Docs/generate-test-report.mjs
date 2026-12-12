// Builds Docs/TEST_REPORT.md (tables) from the Vitest JSON results and the coverage summary.
// Usage: node Docs/generate-test-report.mjs <backend.json> <frontend.json> <coverage-summary.json> <output.md>
import { readFileSync, writeFileSync } from "node:fs";

const [backendPath, frontendPath, coveragePath, outPath] = process.argv.slice(2);
const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const norm = (path) => path.replace(/\\/g, "/");
const cell = (text) => String(text).replace(/\|/g, "\\|");
const row = (cells) => "| " + cells.map(cell).join(" | ") + " |";
const table = (head, rows) => [row(head), row(head.map(() => "---")), ...rows.map(row)].join("\n");
const verdict = (status) => (status === "passed" ? "PASS" : status === "failed" ? "FAIL" : status.toUpperCase());

function shortName(path) {
  const p = norm(path);
  const i = Math.max(p.lastIndexOf("/tests/"), p.lastIndexOf("/src/"));
  return i >= 0 ? p.slice(i + 1) : p;
}

function suiteSection(title, results) {
  const files = results.testResults
    .map((file) => {
      const tests = file.assertionResults;
      return {
        name: shortName(file.name),
        tests,
        passed: tests.filter((t) => t.status === "passed").length,
        failed: tests.filter((t) => t.status === "failed").length,
        ms: Math.round(file.endTime - file.startTime),
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  const total = files.reduce((sum, f) => sum + f.tests.length, 0);
  const passed = files.reduce((sum, f) => sum + f.passed, 0);
  const failed = files.reduce((sum, f) => sum + f.failed, 0);

  const summary = table(
    ["Test files", "Tests", "Passed", "Failed", "Result"],
    [[files.length, total, passed, failed, failed === 0 ? "PASS" : "FAIL"]],
  );
  const byFile = table(
    ["File", "Tests", "Passed", "Failed", "Time (ms)"],
    files.map((f) => [f.name, f.tests.length, f.passed, f.failed, f.ms]),
  );
  const every = table(
    ["File", "Suite", "Test", "Result", "Time (ms)"],
    files.flatMap((f) =>
      f.tests.map((t) => [f.name, t.ancestorTitles.join(" > "), t.title, verdict(t.status), Math.round(t.duration ?? 0)]),
    ),
  );
  return `## ${title}\n\n### Summary\n\n${summary}\n\n### Results by file\n\n${byFile}\n\n### Every test\n\n${every}\n`;
}

function coverageSection(summary) {
  const pct = (metric) => metric.pct + "%";
  const files = Object.entries(summary)
    .filter(([key]) => key !== "total")
    .map(([key, v]) => [shortName(key), pct(v.statements), pct(v.branches), pct(v.functions), pct(v.lines)])
    .sort((a, b) => a[0].localeCompare(b[0]));
  const t = summary.total;
  files.push(["**All files**", pct(t.statements), pct(t.branches), pct(t.functions), pct(t.lines)]);
  return `## Backend code coverage\n\n${table(["File", "Statements", "Branches", "Functions", "Lines"], files)}\n`;
}

const report = [
  "# Test Report",
  "",
  `Generated on ${new Date().toISOString().slice(0, 10)} with Node ${process.version}.`,
  "",
  suiteSection("Backend tests (Vitest + Supertest)", read(backendPath)),
  coverageSection(read(coveragePath)),
  suiteSection("Frontend tests (Vitest + React Testing Library)", read(frontendPath)),
].join("\n");

writeFileSync(outPath, report);
console.log("Wrote " + outPath);
