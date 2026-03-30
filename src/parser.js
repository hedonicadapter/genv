import fs from "node:fs";

export function parseExisting(filePath, fsModule = fs) {
  if (!fsModule.existsSync(filePath)) return [];

  const lines = fsModule.readFileSync(filePath, "utf8").split("\n");

  return lines.map((line) => {
    const match = line.match(/^([A-Z0-9_]+)=/);
    return {
      raw: line,
      key: match ? match[1] : null,
    };
  });
}
