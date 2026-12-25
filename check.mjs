#!/usr/bin/env node
// Checks that AGENTS.md still tells the truth. Node 18+, no dependencies, never writes or uses the network.
// Usage: node check.mjs [project folder]
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(process.argv[2] ?? ".");
const file = join(root, "AGENTS.md");
if (!existsSync(file)) {
  console.error(`No AGENTS.md in ${root}`);
  process.exit(2);
}
const problems = [];
const lines = readFileSync(file, "utf8").split(/\r?\n/);
let scripts = null;
try {
  scripts = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).scripts ?? {};
} catch (e) {
  if (e.code !== "ENOENT") problems.push(["package.json", "can't be read as JSON"]);
}

lines.forEach((line, i) => {
  const at = `line ${i + 1}`;
  // Placeholders like [Framework and version]; real links such as [text](url) and checkboxes are fine.
  for (const m of line.matchAll(/\[([^\]]{2,})\](?![(\[])/g)) problems.push([at, `placeholder left: [${m[1].slice(0, 50)}]`]);
  if (scripts) {
    for (const m of line.matchAll(/\b(?:npm|pnpm|yarn|bun) run ([\w:.-]+)/g)) {
      if (!(m[1] in scripts)) problems.push([at, `script "${m[1]}" isn't in package.json`]);
    }
    if (/\bnpm (?:test|t)\b/.test(line) && !("test" in scripts)) problems.push([at, `script "test" isn't in package.json`]);
  }
  // `paths/like/this.ts` in backticks should exist. Skips commands, globs, placeholders, packages and URLs.
  for (const m of line.matchAll(/`([^`\s]+)`/g)) {
    const p = m[1].replace(/^\.\//, "");
    const looksLikePath = p.endsWith("/") || (p.includes("/") && /\.\w+$/.test(p));
    if (!looksLikePath || /[*<>[\]{}()$:"']|^[@/~]/.test(p)) continue;
    if (!existsSync(join(root, p))) problems.push([at, `path doesn't exist: ${p}`]);
  }
});
if (!lines.some((l) => /^#+ .*\b(done|finished|acceptance)\b/i.test(l))) {
  problems.push(["file", 'no "Done means" section, so the agent decides what finished looks like']);
}
if (lines.length > 200) problems.push(["file", `${lines.length} lines. Agents load this every session: aim for under 200`]);

for (const [where, what] of problems) console.log(`${where}: ${what}`);
console.log(problems.length ? `\n${problems.length} to fix` : "AGENTS.md matches the project");
process.exit(problems.length ? 1 : 0);
