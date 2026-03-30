import fs from "node:fs";
import path from "node:path";
import { globSync } from "glob";

export function extractEnvVars(content) {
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

export function scanFiles({ include, exclude, cwd = process.cwd(), fsModule = fs }) {
  const files = globSync(include, {
    cwd,
    ignore: [exclude],
    nodir: true,
  });

  const envVars = new Set();

  for (const file of files) {
    const fullPath = path.resolve(cwd, file);
    const content = fsModule.readFileSync(fullPath, "utf8");
    const vars = extractEnvVars(content);

    for (const key of vars) {
      envVars.add(key);
    }
  }

  return Array.from(envVars).sort();
}
