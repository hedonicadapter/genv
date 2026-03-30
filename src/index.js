import fs from "node:fs";
import path from "node:path";
import { buildOutput } from "./builder.js";
import { parseArgs, usage } from "./cli.js";
import { parseExisting } from "./parser.js";
import { scanFiles } from "./scanner.js";

export function run(argv = process.argv.slice(2), runtime = {}) {
  const {
    cwd = process.cwd(),
    fsModule = fs,
    logger = console,
    commandName = "genv",
  } = runtime;

  let options;
  try {
    options = parseArgs(argv);
  } catch (error) {
    logger.error(error.message);
    logger.error("");
    logger.error(usage(commandName));
    return 1;
  }

  if (options.help) {
    logger.log(usage(commandName));
    return 0;
  }

  const detected = scanFiles({
    include: options.include,
    exclude: options.exclude,
    cwd,
    fsModule,
  });

  const outPath = path.resolve(cwd, options.out);
  const existing = parseExisting(outPath, fsModule);
  const result = buildOutput(existing, detected, options.optionalPrefix);

  if (options.dryRun) {
    logger.log(result);
    return 0;
  }

  fsModule.writeFileSync(outPath, result);
  logger.log(`Generated ${options.out}`);
  logger.log(`Found ${detected.length} env vars`);

  return 0;
}

export function main(argv = process.argv.slice(2), runtime = {}) {
  const exitCode = run(argv, runtime);
  if (exitCode !== 0) {
    process.exitCode = exitCode;
  }
}
