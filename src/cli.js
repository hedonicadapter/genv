export const DEFAULT_OPTIONS = {
  out: ".env.template",
  include: "src/**/*.{js,ts,jsx,tsx}",
  exclude: "node_modules/**",
  optionalPrefix: "OPTIONAL_",
  dryRun: false,
  help: false,
};

export function usage(command = "genv") {
  return [
    "Scan code for environment variables and generate or update an env template file.",
    "",
    `Usage: ${command} [options]`,
    "",
    "Options:",
    "  --out <path>             Output file path (default: .env.template)",
    "  --include <glob>         Include glob (default: src/**/*.{js,ts,jsx,tsx})",
    "  --exclude <glob>         Exclude glob (default: node_modules/**)",
    "  --optional-prefix <str>  Prefix used to annotate optional keys",
    "  --dry-run                Print output without writing a file",
    "  -h, --help               Show help",
  ].join("\n");
}

export function parseArgs(argv) {
  const options = { ...DEFAULT_OPTIONS };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];

    if (arg === "--out") options.out = requireValue(argv, ++i, "--out");
    else if (arg === "--include") {
      options.include = requireValue(argv, ++i, "--include");
    } else if (arg === "--exclude") {
      options.exclude = requireValue(argv, ++i, "--exclude");
    } else if (arg === "--optional-prefix") {
      options.optionalPrefix = requireValue(argv, ++i, "--optional-prefix");
    } else if (arg === "--dry-run") options.dryRun = true;
    else if (arg === "--help" || arg === "-h") options.help = true;
    else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return options;
}

function requireValue(argv, index, argName) {
  const value = argv[index];
  if (!value || value.startsWith("-")) {
    throw new Error(`Missing value for ${argName}`);
  }
  return value;
}
