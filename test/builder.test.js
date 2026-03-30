import test from "node:test";
import assert from "node:assert/strict";
import { buildOutput } from "../src/builder.js";

test("buildOutput preserves existing lines and appends new keys", () => {
  const existing = [
    { raw: "# existing", key: null },
    { raw: "API_URL=https://example.com", key: "API_URL" },
  ];

  const output = buildOutput(existing, ["API_URL", "NEW_KEY", "OPTIONAL_FOO"], "OPTIONAL_");

  assert.equal(
    output,
    [
      "# existing",
      "API_URL=https://example.com",
      "",
      "# --- Auto-added ---",
      "NEW_KEY=",
      "OPTIONAL_FOO=",
      "# optional",
    ].join("\n")
  );
});
