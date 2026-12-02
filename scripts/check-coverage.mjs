import { readFileSync } from "node:fs";

const minimum = 90;
const report = JSON.parse(readFileSync("coverage/coverage-summary.json", "utf8"));
const groups = {
  frontend: { covered: 0, total: 0 },
  backend: { covered: 0, total: 0 },
};

for (const [file, counts] of Object.entries(report)) {
  if (file === "total") continue;
  const backend = /\/src\/(?:app\/api\/|features\/[^/]+\/server\/)/.test(file.replaceAll("\\", "/"));
  const group = backend ? groups.backend : groups.frontend;
  group.covered += counts.lines.covered;
  group.total += counts.lines.total;
}

for (const [name, { covered, total }] of Object.entries(groups)) {
  const percent = total ? 100 * covered / total : 0;
  console.log(`${name}: ${covered}/${total} lines (${percent.toFixed(2)}%)`);
  if (percent < minimum) process.exitCode = 1;
}
