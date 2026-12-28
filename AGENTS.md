# AGENTS.md

Repository-specific instructions for AI coding agents working on `@raulmoracode/icons`.
It complements [CONTRIBUTING.md](CONTRIBUTING.md) and
[ARCHITECTURE.md](ARCHITECTURE.md); when they disagree with this file, follow this file
for agent behavior and update the docs together.

## Project snapshot

- **Package:** `@raulmoracode/icons`, version `2.1.0` in `package.json`, MIT license,
  published to the public npm registry.
- **What it is:** a React 19 SVG icon library written in TypeScript and built as native
  ESM. It currently ships 21 icons in three groups: `enterprise` (`Apple`, `Github`,
  `OpenCode`), `so` (`Linux`, `Windows`) and `common` (`Copy`, `CopyCheck`, `Create`,
  `Globe`, `Icon`, `Language`, `Light`, `Link`, `Mail`, `Palette`, `Plugin`, `Repo`,
  `Share`, `Star`, `Website`, `X`).
- **Dependencies:** `react` is a peer dependency (`^19.0.0`); there are no runtime
  dependencies. Dev tooling: TypeScript 7, Vitest 5, Biome 2.6.11, Vite 8, Testing Library.
- **Package manager:** pnpm 12 (`packageManager` in `package.json`). `pnpm-workspace.yaml`
  and `pnpm-lock.yaml` are tracked; CI uses Node.js 24 from `.nvmrc` and pnpm 12.
- **Generated files:** `src/index.ts`, the `exports` map in `package.json` and the
  generated blocks in `README.md` come from `scripts/generate-registry.mjs`.

## Commands

| Command | Purpose |
| --- | --- |
| `pnpm install` | Install dependencies from the lockfile. |
| `pnpm run build` | Clean `dist/` and compile `src/` with `tsc`. |
| `pnpm run generate` | Regenerate `src/index.ts`, `package.json` `exports` and README blocks. |
| `pnpm run generate:check` | Fail if generated files are stale (no writes). |
| `pnpm run check` | Run Biome lint and format checks. |
| `pnpm run typecheck` | Typecheck source and test files with `tsconfig.test.json`. |
| `pnpm run format` | Format files with Biome (`biome format --write .`). |
| `pnpm test` | Run the Vitest suite once. |
| `pnpm run test:coverage` | Run Vitest with V8 coverage thresholds. |
| `pnpm run test:watch` | Run Vitest in watch mode. |

**Before declaring any change complete, run the CI sequence in this order:**

```bash
pnpm run generate:check
pnpm run check
pnpm run typecheck
pnpm run test:coverage
pnpm run build
```

Report the commands that actually ran and their real outcomes. Never claim a check
passed without observing it; state explicitly what was not run.

## Where things live

- `src/types.ts` - the `IconProps` contract shared by every icon.
- `src/icons/<group>/<Name>.tsx` + `Name.test.tsx` - icon component and its test.
- `src/index.ts` - generated barrel exporting every icon.
- `src/index.test.ts` - dynamic registry test asserting the barrel matches icon files.
- `scripts/generate-registry.mjs` - dependency-free registry generator.
- `package.json` - scripts, dependencies, peer dependency and generated `exports`.
- `tsconfig.json`, `vitest.config.ts`, `biome.json` - build, test and lint configuration.
- `.github/workflows/ci.yml` - `test` job on pushes to `main` and pull requests.
- `.github/workflows/publish.yml` - gated npm publish workflow triggered by `v*` tags.
- `docs/RELEASING.md` - authoritative release, publishing and rollback policy.
- `.opencode/opencode.json` - project OpenCode plugins and skills catalog (dev tooling).
- `README.md`, `ARCHITECTURE.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `CHANGELOG.md`,
  `SECURITY.md` - project docs.

## Hard rules

### Never hand-edit generated files

Do not edit these by hand:

- `src/index.ts`
- the `exports` map in `package.json`
- the content between `<!-- usage:start -->` and `<!-- usage:end -->` or between
  `<!-- icons-<group>:start -->` and `<!-- icons-<group>:end -->` in `README.md`

Change icon sources or `scripts/generate-registry.mjs`, run `pnpm run generate`, and
commit the regenerated files. CI fails on drift through `pnpm run generate:check`.

### Respect the icon contract

- File `src/icons/<group>/<Name>.tsx` must export a named function named exactly `<Name>`;
  the generator throws otherwise. Do not add default exports.
- Keep the `IconProps` defaults and behavior: `size = 24`, `color = 'currentColor'`,
  `viewBox` sized to the artwork (usually `0 0 24 24`; `Github` is `0 0 16 16`,
  `Linux` is `0 0 448 512`, `Language` is `0 0 512 512`, `OpenCode` is `0 0 240 300`),
  `width`/`height` from `size`.
- `className` falls back to a Tailwind class (usually `size-4`; `Apple` uses
  `size-4 shrink-0`) when omitted; `style` is forwarded; `aria-hidden="true"` is the
  default; `{...props}` is spread after the defaults so callers can override attributes.
- Stroke icons use `fill="none"`, `stroke={color}`, `strokeWidth="2"`, round caps and
  joins. Filled icons use `fill={color}`.
- An optional first JSDoc comment `/** Description */` feeds the README icon list.
- Every icon needs a sibling test file matching the existing test pattern (render,
  custom `size`, `color`, `className`, `style`, `viewBox`, `aria-hidden`).

### New icon group

The generator's `GROUPS` array is hardcoded. Adding a group requires updating `GROUPS` in
`scripts/generate-registry.mjs`, creating `src/icons/<group>/` with icon and test files,
and adding `<!-- icons-<group>:start -->` / `<!-- icons-<group>:end -->` markers to
`README.md`.

### Dependencies and configuration

- Do not add runtime dependencies. `react` stays a peer dependency only.
- Avoid new dev dependencies unless the task requires them and the need is explained.
- Do not hand-edit the `exports` map, change the package version, create or push git tags,
  change publishing settings or modify `.github/workflows/ci.yml` or
  `.github/workflows/publish.yml` unless the task explicitly asks for it. Release steps
  follow `docs/RELEASING.md`; pushing a tag or publishing requires explicit user
  authorization.
- Do not remove or rewrite `.opencode/opencode.json` or the project's OpenCode setup as a
  side effect of unrelated work.
- Never commit secrets, tokens or credentials.

## Code style

- Formatting is enforced by Biome (`biome.json`): 2-space indentation, single quotes,
  semicolons, `es5` trailing commas. Markdown files are excluded from Biome formatting
  through the `*.md` override in `biome.json`. Run `pnpm run check` / `pnpm run format`.
- TypeScript is strict (`tsconfig.json`), with `isolatedModules`. Source is ESM;
  generated imports use explicit `.js` extensions.
- Use named exports; keep one component per icon file.
- Keep comments purposeful and rare; do not restate code in comments.
- Write docs, commit messages and pull request text in English.

## Git workflow

Committed changes follow the repository's issue → branch → pull request flow:

1. Create or reuse an issue with a Conventional title (`type: summary`).
2. Branch from updated `main` as `<prefix>/<issue-number>-<slug>` (lowercase letters,
   digits and hyphens; 50 characters or fewer; one logical change per branch).
3. Commit with Conventional Commits using the same prefix, imperative mood, no trailing
   period, issue reference in the footer (`Closes #N`).
4. Open a pull request against `main` with an English body covering summary, motivation,
   implementation, scope, real testing evidence, acceptance criteria, security and
   compatibility, risks and `Closes #N`. Keep the PR scoped to one logical change; split
   mixed work into separate flows.
5. Apply the repository's catalog labels: one `type:` matching the title/branch prefix,
   zero to two `area:` labels, a `risk:` label only at level 2 or 3 (never both), and
   marks only with evidence (`breaking-change`, `needs-migration`, `ai-assisted`).

Release PRs are the exception to the branch format: branch `release/<issue>-X.Y.Z`, title
`chore(release): X.Y.Z`, containing the version bump in `package.json`, the `CHANGELOG.md`
move from `[Unreleased]` to `## [X.Y.Z] - YYYY-MM-DD` and version references in docs.
After merge with green CI, tagging and publishing remain separate explicitly authorized
actions; follow `docs/RELEASING.md`.

Never commit directly to `main`. Do not force-push, rewrite published history, delete
branches, merge pull requests, close issues, change labels, or publish releases unless
the user explicitly asks for that specific action.

## Documentation discipline

When a change alters behavior, scripts, tooling, release steps or conventions, update the
affected docs in the same change: `README.md`, `ARCHITECTURE.md`, `CONTRIBUTING.md`,
`docs/RELEASING.md`, `CHANGELOG.md` (for user-visible changes, under `[Unreleased]`) or
this file. Do not leave docs contradicting the code.

## Reporting

End work with a concise report of what changed (files and outcomes), the commands that
ran with real results, anything that could not be verified, and remaining work or
assumptions. Do not invent results, versions or URLs.
