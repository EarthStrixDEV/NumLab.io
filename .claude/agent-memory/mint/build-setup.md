# Build Setup — NumLab.io

**Last updated:** 2026-04-23

## Validation Script

`D:\Dev\NumLab\scripts\validate-playgrounds.ts`

- Uses `fast-glob` (installed in devDependencies) to find `content/**/*.playground.ts`
- Uses `pathToFileURL` from `node:url` — required for Windows dynamic import paths
- 8ms budget enforced only on `compute()`. `step.init()` gets a warning only (no hard fail).
- `step` and `compute` are mutually exclusive — fails if both present, fails if neither present
- Exit code 1 on any failure

Run with: `./node_modules/.bin/tsx scripts/validate-playgrounds.ts`

## Validation Status (as of 2026-04-23)

All 3 playgrounds passed on first run:
- content/matrix/multiply.playground.ts — compute pattern, domain: math
- content/geometry/linear-transform.playground.ts — (unseen content, passed automatically)
- content/sorting/bubble-step.playground.ts — step pattern, domain: algorithms

## Deployment Config

`vercel.json` — framework: nextjs, buildCommand runs validate then next build.
Headers added: X-Content-Type-Options, Referrer-Policy, X-Frame-Options.

`.vercelignore` — excludes Docs/, Templates/, .claude/, *.md (except README.md)

## Package.json scripts (confirmed present)

- `"validate": "tsx scripts/validate-playgrounds.ts"`
- `"build": "npm run validate && next build"`

## Known Issues

- Node v22.11.0 triggers EBADENGINE warn for eslint-visitor-keys@5.0.1 (requires ^22.13.0).
  Not a blocker — build still works. Harmless on Vercel (uses Node 22.x latest).
- 1 critical severity vulnerability flagged by npm audit — team should run `npm audit fix`.
