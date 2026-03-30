#!/usr/bin/env node

/**
 * genv
 *
 * A CLI to scan your project for environment variable usage and
 * generate/update a .env.template file.
 *
 * Features:
 * - Scans for process.env.X and import.meta.env.X
 * - Deduplicates keys
 * - Merges with existing template (preserves comments & values)
 * - Marks new keys
 * - Supports flags
 *
 * Usage:
 *   npx genv
 *   npx genv --out .env.example --include "src/*.{ts,js}"
 */

import fs from "fs";
import glob from "glob";

// ----------------------
// CLI ARG PARSING
// ----------------------
const args = process.argv.slice(2);

const options = {
  out: ".env.template",
  include: "src/**/*.{js,ts,jsx,tsx}",
  exclude: "node_modules/**",
  optionalPrefix: "OPTIONAL_",
  dryRun: false,
};

for (let i = 0; i < args.length; i++) {
  const arg = args[i];

  if (arg === "--out") options.out = args[++i];
  else if (arg === "--include") options.include = args[++i];
  else if (arg === "--exclude") options.exclude = args[++i];
  else if (arg === "--optional-prefix") options.optionalPrefix = args[++i];
  else if (arg === "--dry-run") options.dryRun = true;
}

// ----------------------
// SCAN FILES
// ----------------------
function extractEnvVars(content) {
  const vars = new Set();

  const patterns = [
    /process\.env\.([A-Z0-9_]+)/g,
    /import\.meta\.env\.([A-Z0-9_]+)/g,
    /process\.env\["([A-Z0-9_]+)"\]/g,
    /process\.env\['([A-Z0-9_]+)'\]/g,
  ];

  for (const pattern of patterns) {
    for (const match of content.matchAll(pattern)) {
      vars.add(match[1]);
    }
  }

  return vars;
}

function scanFiles() {
  const files = glob.sync(options.include, {
    ignore: [options.exclude],
  });

  const envVars = new Set();

  for (const file of files) {
    const content = fs.readFileSync(file, "utf8");
    const vars = extractEnvVars(content);
    vars.forEach((v) => envVars.add(v));
  }

  return Array.from(envVars).sort();
}

// ----------------------
// MERGE WITH EXISTING
// ----------------------
function parseExisting(filePath) {
  if (!fs.existsSync(filePath)) return [];

  const lines = fs.readFileSync(filePath, "utf8").split("\n");

  return lines.map((line) => {
    const match = line.match(/^([A-Z0-9_]+)=/);
    return {
      raw: line,
      key: match ? match[1] : null,
    };
  });
}

function buildOutput(existingLines, newKeys) {
  const existingKeys = new Set(
    existingLines.filter((l) => l.key).map((l) => l.key),
  );

  const output = [...existingLines];

  const newOnes = newKeys.filter((k) => !existingKeys.has(k));

  if (newOnes.length > 0) {
    output.push({ raw: "", key: null });
    output.push({ raw: "# --- Auto-added ---", key: null });

    for (const key of newOnes) {
      const isOptional = key.startsWith(options.optionalPrefix);

      output.push({
        raw: `${key}=${isOptional ? "" : ""}`,
        key,
      });

      if (isOptional) {
        output.push({ raw: "# optional", key: null });
      }
    }
  }

  return output.map((l) => l.raw).join("\n");
}

// ----------------------
// MAIN
// ----------------------
function main() {
  const detected = scanFiles();

  const existing = parseExisting(options.out);

  const result = buildOutput(existing, detected);

  if (options.dryRun) {
    console.log(result);
    return;
  }

  fs.writeFileSync(options.out, result);

  console.log(`✔ Generated ${options.out}`);
  console.log(`✔ Found ${detected.length} env vars`);
}

main();
