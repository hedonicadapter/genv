export function buildOutput(existingLines, newKeys, optionalPrefix = "OPTIONAL_") {
  const existingKeys = new Set(existingLines.filter((line) => line.key).map((line) => line.key));
  const output = [...existingLines];

  const newOnes = newKeys.filter((key) => !existingKeys.has(key));

  if (newOnes.length > 0) {
    output.push({ raw: "", key: null });
    output.push({ raw: "# --- Auto-added ---", key: null });

    for (const key of newOnes) {
      output.push({ raw: `${key}=`, key });

      if (key.startsWith(optionalPrefix)) {
        output.push({ raw: "# optional", key: null });
      }
    }
  }

  return output.map((line) => line.raw).join("\n");
}
