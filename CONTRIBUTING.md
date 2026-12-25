# Contributing to Agent Town

Before contributing, read the [MIT + NO CLAUDE License (MITNC-1.0)](LICENSE), including its exclusions in Section 2. Only submit material you have the right to contribute on those terms.

Use [the setup instructions](README.md#run-locally) and work on a short-lived branch. For a new feature, open an issue describing the fictional scenario, expected behavior and consent boundary before implementing it. For a bug, include a minimal reproduction with invented data. Use [the private reporting process](SECURITY.md) for security issues.

## Verify a change

```sh
pnpm lint
pnpm test
pnpm build
pnpm exec playwright install --only-shell chromium
PLAYWRIGHT_PRODUCTION=1 pnpm test:e2e --reporter=list --workers=2
```

The browser tests start their own loopback server on port 3000. Stop any existing development server first. On Linux, install required system libraries for Playwright if missing. CI runs the same production checks. Run `pnpm test:e2e` without the environment variable to test development mode.

## ESLint compatibility

The lint command uses ESLint 10.17.0 with the Next.js 16.5.3 Core Web Vitals and TypeScript presets. Next.js adapts the React and import rules to the ESLint 10 context API. The React, import and JSX accessibility plugins still declare peer ranges ending at ESLint 9. The pnpm settings in `package.json` allow only the three tested plugin versions with this exact ESLint release.

When updating these dependencies, check the upstream peer ranges first. Remove allowances once upstream supports the new version. Run `pnpm install --strict-peer-dependencies --frozen-lockfile --ignore-scripts`, `pnpm lint` and `pnpm test`. The compatibility test verifies diagnostics on an in-memory TSX example, including all six enabled accessibility rules.

## Send a pull request

- Explain one change, link the issue and list commands and outcomes. Include an empty-state check for a changed public page.
- Keep TypeScript strict. Put domain rules in `src/domain` with focused tests in `tests/unit`. Use Playwright in `tests/e2e` for user-visible behavior.
- Update route and action metadata when changing a visitor workflow. Give every write its own consent check, and keep browsing side-effect free.
- Use only fictional fixtures. Never include operator data, access keys, tracking, external model calls, payment connections or real-world actions.
- Keep the lockfile reproducible. Explain new dependencies and their license terms. Wait for CI and maintainer review before merging.
