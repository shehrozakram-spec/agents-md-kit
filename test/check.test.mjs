import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));

function check(files) {
  const dir = mkdtempSync(join(tmpdir(), "agents-md-"));
  try {
    for (const [name, text] of Object.entries(files)) {
      mkdirSync(dirname(join(dir, name)), { recursive: true });
      writeFileSync(join(dir, name), text);
    }
    const r = spawnSync(process.execPath, [join(root, "check.mjs"), dir], { encoding: "utf8" });
    return { code: r.status, out: r.stdout + r.stderr };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const pkg = '{"scripts":{"build":"x"}}';
const done = "\n## Done means\n";

test("passes when the file matches the project", () => {
  const r = check({ "package.json": pkg, "src/a.ts": "", "AGENTS.md": "See [docs](https://x.y) and `src/a.ts`.\n- [ ] box\nnpm run build" + done });
  assert.equal(r.code, 0, r.out);
});

test("finds missing scripts and paths", () => {
  const r = check({ "package.json": pkg, "AGENTS.md": "`src/gone.ts`\nnpm run lint\nnpm test" + done });
  assert.equal(r.code, 1);
  assert.match(r.out, /src\/gone\.ts/);
  assert.match(r.out, /"lint"/);
  assert.match(r.out, /"test"/);
});

test("finds leftover placeholders", () => {
  assert.match(check({ "AGENTS.md": "- [Framework and version]" + done }).out, /placeholder left/);
});

test("ignores commands, globs, packages and URLs", () => {
  const r = check({ "AGENTS.md": "`npm install` `src/**/*.ts` `@/lib/x.ts` `https://a.b/c.js` `~/.ssh/id`" + done });
  assert.equal(r.code, 0, r.out);
});

test("wants a definition of done", () => {
  assert.match(check({ "AGENTS.md": "# Rules" }).out, /Done means/);
});

test("exits with 2 when there is no AGENTS.md", () => {
  assert.equal(check({ "README.md": "" }).code, 2);
});
