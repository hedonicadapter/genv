import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { run } from "../src/index.js";

function makeLogger() {
  const logs = [];
  const errors = [];

  return {
    logs,
    errors,
    logger: {
      log: (line) => logs.push(String(line)),
      error: (line) => errors.push(String(line)),
    },
  };
}

test("run writes merged template from scanned files", () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "genv-test-"));
  const srcDir = path.join(tempDir, "src");
  fs.mkdirSync(srcDir, { recursive: true });

  fs.writeFileSync(
    path.join(srcDir, "app.js"),
    "const v = process.env.API_URL; const z = import.meta.env.VITE_FOO;",
    "utf8"
  );

  fs.writeFileSync(path.join(tempDir, ".env.template"), "EXISTING=1\n", "utf8");

  const { logger } = makeLogger();
  const code = run([], { cwd: tempDir, logger });

  assert.equal(code, 0);

  const out = fs.readFileSync(path.join(tempDir, ".env.template"), "utf8");
  assert.match(out, /EXISTING=1/);
  assert.match(out, /API_URL=/);
  assert.match(out, /VITE_FOO=/);
});

test("run supports dry-run output", () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "genv-test-"));
  const srcDir = path.join(tempDir, "src");
  fs.mkdirSync(srcDir, { recursive: true });

  fs.writeFileSync(path.join(srcDir, "env.ts"), "const x = process.env.MY_KEY;", "utf8");

  const { logs, logger } = makeLogger();
  const code = run(["--dry-run"], { cwd: tempDir, logger });

  assert.equal(code, 0);
  assert.ok(logs.join("\n").includes("MY_KEY="));
  assert.equal(fs.existsSync(path.join(tempDir, ".env.template")), false);
});
