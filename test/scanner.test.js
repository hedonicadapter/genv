import test from "node:test";
import assert from "node:assert/strict";
import { extractEnvVars } from "../src/scanner.js";

test("extractEnvVars finds supported env access patterns", () => {
  const source = `
    const a = process.env.API_KEY;
    const b = process.env["TOKEN"];
    const c = process.env['MODE'];
    const d = import.meta.env.VITE_URL;
    const e = process.env.API_KEY;
  `;

  const result = Array.from(extractEnvVars(source)).sort();

  assert.deepEqual(result, ["API_KEY", "MODE", "TOKEN", "VITE_URL"]);
});
