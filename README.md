# genv

`genv` scans your codebase for environment variable usage and generates or updates an env template file.

## Install

```bash
npm install -g genv
```

Or run without installing globally:

```bash
npx genv
```

## Usage

```bash
genv [options]
```

### Options

- `--out <path>`: Output file path (default: `.env.template`)
- `--include <glob>`: Include glob (default: `src/**/*.{js,ts,jsx,tsx}`)
- `--exclude <glob>`: Exclude glob (default: `node_modules/**`)
- `--optional-prefix <str>`: Prefix that marks optional env vars (default: `OPTIONAL_`)
- `--dry-run`: Print generated content instead of writing file
- `-h, --help`: Show help text

## Examples

Generate a default template:

```bash
genv
```

Write to `.env.example` and scan all source files:

```bash
genv --out .env.example --include "**/*.{js,ts,jsx,tsx}" --exclude "**/*.test.*"
```

Preview output without writing:

```bash
genv --dry-run
```

## Merge behavior

When the output file already exists:

- Existing lines are preserved as-is, including comments and current values.
- New keys are appended under `# --- Auto-added ---`.
- Duplicate keys are not re-added.

## Release workflow (maintainers)

1. Update `CHANGELOG.md`.
2. Bump version: `npm version patch|minor|major`.
3. Push commit and tag.
4. Run `npm publish` manually, or use the GitHub Actions workflow on release tags.

## Development

```bash
npm install
npm test
npm run pack:check
```
