# Architecture

This document describes how `@raulmoracode/icons` is organized, how an icon becomes a
published module, and how the generated files, tests, build and CI pipeline fit together.

## Purpose and goals

`@raulmoracode/icons` is a React icon component library published to the public npm
registry as native ESM.

- **Small, tree-shakeable package:** one component per icon, named exports, subpath
  exports per icon and `"sideEffects": false`.
- **Predictable contribution path:** adding an icon means adding two files (`Name.tsx`
  and `Name.test.tsx`) and running the generator.
- **Generated registration:** the barrel file, `package.json` `exports` map and the
  generated README blocks are derived from `src/icons` and verified in CI.
- **No runtime dependencies:** `react` is declared as a peer dependency only.
- **Automated quality gate and publishing:** CI checks generation drift, lint/format,
  tests and the build; a `v*` tag triggers the gated publish workflow
  (`.github/workflows/publish.yml`) defined in [docs/RELEASING.md](docs/RELEASING.md).

Non-goals: a hosted demo or icon search app (the earlier IconLab app was removed in
PR #14), icon fonts, SVG sprites, and bindings for frameworks other than React.

## High-level flow

```text
src/icons/<group>/<Name>.tsx       icon source + optional JSDoc description
src/icons/<group>/<Name>.test.tsx  component test
src/types.ts                       shared IconProps contract
        |
        +--> scripts/generate-registry.mjs
        |        |
        |        +--> src/index.ts            barrel of named exports
        |        +--> package.json exports    per-icon subpath entries
        |        +--> README.md               usage sample + icon lists
        |
        +--> tsc (tsconfig.json) --> dist/ (ESM JS, .d.ts, declaration maps)
        +--> vitest + jsdom      --> component and registry tests
        +--> biome               --> lint and format check

.github/workflows/ci.yml
  test job    : generate:check -> check -> typecheck -> test:coverage -> build
.github/workflows/publish.yml
  publish job : on v* tag, validate tag/version/CHANGELOG/main + green CI, verify build
                and tarball, publish latest|next with provenance, verify gitHead and
                clean install, create GitHub Release
```

## Directory layout

| Path | Role |
| --- | --- |
| `src/icons/enterprise/` | Filled company/product logos: `Apple`, `Github`, `OpenCode`. |
| `src/icons/so/` | Filled operating-system logos: `Linux`, `Windows`. |
| `src/icons/common/` | General UI icons: `Copy`, `CopyCheck`, `Create`, `Globe`, `Icon`, `Language`, `Light`, `Link`, `Mail`, `Palette`, `Plugin`, `Repo`, `Share`, `Star`, `Website`, `X`. |
| `src/types.ts` | `IconProps` interface shared by every icon component. |
| `src/index.ts` | Generated barrel exporting every icon component. |
| `src/index.test.ts` | Registry consistency test: exported names must equal icon files. |
| `src/generator.test.ts` | Deterministic fixture tests for `scripts/generate-registry.mjs`. |
| `src/icons/contract.test.tsx` | Shared contract tests for icon defaults, `aria-hidden` overrides and prop forwarding. |
| `src/test-setup.ts` | Vitest setup importing `@testing-library/jest-dom/vitest`. |
| `scripts/generate-registry.mjs` | Node script that generates the barrel, exports and README blocks. |
| `scripts/clean.mjs` | Removes `dist/` before each build. |
| `scripts/check-declarations.mjs` | Verifies built `.d.ts` files use resolvable relative `.js` specifiers. |
| `dist/` | Build output from `tsc` (cleaned before each build, gitignored). |
| `.github/workflows/ci.yml` | GitHub Actions `test` job for pushes to `main` and pull requests. |
| `.github/workflows/publish.yml` | Tag-triggered npm publish workflow with release gates. |
| `.github/CODEOWNERS` | Default code owner for repository changes. |
| `.github/dependabot.yml` | Weekly grouped npm and GitHub Actions update automation. |
| `.github/ISSUE_TEMPLATE/` | Bug report / feature request forms and private-security contact link. |
| `.github/pull_request_template.md` | Pull request structure aligned with the project conventions. |
| `.editorconfig` | Shared editor settings (UTF-8, LF, 2 spaces, final newline). |
| `.nvmrc` | Node.js 24 version pin used locally and by CI/publish. |
| `CODE_OF_CONDUCT.md` | Community standards and reporting guidance. |
| `docs/RELEASING.md` | Authoritative release, publishing and rollback policy. |
| `docs/MIGRATION.md` | Upgrade guide for breaking changes (`Chain` -> `Link`). |
| `docs/adr/` | Architecture Decision Records; see [docs/adr/README.md](docs/adr/README.md). |
| `package.json` | Package metadata, scripts, dependencies and generated `exports`. |
| `tsconfig.json` | TypeScript compiler configuration for the library build. |
| `tsconfig.test.json` | TypeScript config for `pnpm run typecheck` over source and test files. |
| `vitest.config.ts` | Test runner configuration (jsdom, React plugin, coverage). |
| `biome.json` | Formatter and linter configuration. |
| `pnpm-workspace.yaml` / `pnpm-lock.yaml` | Single-package pnpm workspace and lockfile. |
| `.opencode/opencode.json` | Project-level OpenCode plugins and skills catalog. |
| `README.md` | User documentation with generated usage and icon blocks. |
| `ARCHITECTURE.md` | This document. |
| `CONTRIBUTING.md` | Contributor setup, conventions and workflow. |
| `AGENTS.md` | Repository instructions for AI coding agents. |
| `CHANGELOG.md` | Release history. |
| `SECURITY.md` | Vulnerability reporting policy. |
| `LICENSE` | MIT license. |

## Icon component contract

Each icon is a standalone `.tsx` file in one of the three icon group directories:

1. The file exports a named function whose name matches the file name exactly
   (`Mail.tsx` exports `function Mail`). The generator throws if the name does not match.
2. The component accepts `IconProps` from `src/types.ts`, which extends
   `SVGAttributes<SVGSVGElement>` with `size?: number | string` and `color?: string`.
3. Defaults: `size = 24`, `color = 'currentColor'`, `width`/`height` set from `size`,
   and a `viewBox` sized to the artwork (usually `0 0 24 24`; `Github` uses
   `0 0 16 16`, `Linux` uses `0 0 448 512`, `Language` uses `0 0 512 512` and `OpenCode`
   uses `0 0 240 300`).
4. `className` is applied to the `<svg>`; when omitted, the icon supplies its own
   Tailwind fallback class (usually `size-4`; `Apple` uses `size-4 shrink-0`).
5. Remaining props are spread onto the `<svg>` after the defaults, so callers can
   override attributes such as `aria-hidden`, or add `role`, `aria-label` and event
   handlers.
6. Icons render with `aria-hidden="true"` by default because they are treated as
   decorative.
7. Stroke icons use `fill="none"`, `stroke={color}`, `strokeWidth="2"`,
   `strokeLinecap="round"` and `strokeLinejoin="round"`. Filled icons use
   `fill={color}` with no stroke. Enterprise icons (`Apple`, `Github`, `OpenCode`), SO
   icons (`Linux`, `Windows`) plus `Language`, `Link`, `Mail`, `Repo`, `Star` and
   `Website` are filled; `Copy`, `CopyCheck`, `Create`, `Globe`, `Icon`, `Light`,
   `Palette`, `Plugin`, `Share` and `X` are stroke-based.
8. An optional first JSDoc comment (`/** Description */` at the top of the file) is
   extracted by the generator as the icon description. If it is absent, the README lists
   only the icon name.
9. Every icon has a sibling `Name.test.tsx` covering rendering, custom `size`, `color`,
   `className`, `style`, `viewBox` and `aria-hidden`.

## Public API and packaging

- **Entry point:** `src/index.ts` exports every icon as a named export and re-exports
  the `IconProps` type from `./types.js`. `tsc` compiles `src/` into `dist/`, producing
  `dist/index.js`, `dist/index.d.ts` and declaration maps.
- **`package.json`:** `"type": "module"`, `main`/`module` point to `./dist/index.js`,
  `types` to `./dist/index.d.ts`, `sideEffects` is `false`, and `files` publishes only
  `dist`, `LICENSE` and `README.md`, plus `package.json` by default.
- **`exports` map:** the root `.` entry exposes the barrel and its types.
  `scripts/generate-registry.mjs` appends one subpath per icon
  (`./Apple`, `./Mail`, `./X`, ...) pointing to `./dist/icons/<group>/<Name>.js` and its
  declaration file, then adds `./package.json`. The script preserves the existing root
  entry and regenerates the rest from the icon files.
- **Peer dependency:** `react` `^19.0.0`.
- **Build:** `pnpm run build` cleans `dist/` first, then `tsconfig.json` targets ES2022,
  uses `module: ESNext`, `moduleResolution: bundler`, `jsx: react-jsx`, `strict: true`,
  `isolatedModules: true`, emits declarations and declaration maps to `dist/`, and
  excludes test files and `src/test-setup.ts`.
- **Ignored output:** `dist/` is gitignored and recreated by `pnpm run build` and by the
  publish job.

## Registry generator

`scripts/generate-registry.mjs` is a dependency-free Node ESM script that keeps derived
files in sync with `src/icons`.

- **Configuration:** the `GROUPS` array hardcodes `enterprise` (`ENTERPRISE`/`Enterprise`),
  `so` (`SO`/`SO`) and `common` (`COMMON`/`Common`), including each directory name, the
  comment label used in `src/index.ts`, and the README section title.
- **Collection (`collectIcons`):** reads each group directory, sorts file names, skips
  `.test.tsx`, requires a matching `export function <Name>(`, reads the first JSDoc block
  as the description, and computes the per-icon dist path.
- **Generated outputs:**
  - `src/index.ts`: one `export { Name } from './icons/<group>/<Name>.js';` line per
    icon, grouped by `//GROUP` comment.
  - `package.json`: rewrites the `exports` map while keeping the root `.` entry and
    preserving all other package fields.
  - `README.md`: rebuilds the `usage`, `icons-enterprise`, `icons-so` and
    `icons-common` fenced blocks between their `<!-- id:start -->` and `<!-- id:end -->`
    markers. Missing or malformed markers throw an error.
- **Modes:** default mode writes only files whose content differs; `--check`
  (`pnpm run generate:check`) writes nothing and exits with code 1 listing stale paths.
  Normal mode prints `Generated: ...` or `Registry is up to date.`.
- **Adding a group:** extend `GROUPS` in the script, create the directory and files, and
  add the matching `<!-- icons-<dir>:start -->` / `<!-- icons-<dir>:end -->` markers to
  `README.md` so the generator can replace that block.

## Testing architecture

- **Runner:** Vitest 5 with the React plugin, `environment: 'jsdom'`, `globals: true`
  and setup file `src/test-setup.ts`. Test files match `src/**/*.test.{ts,tsx}`.
- **Coverage:** V8 coverage is configured in `vitest.config.ts` with text, JSON and
  HTML reporters, excluding tests, declarations and `dist`. `pnpm run test:coverage`
  enforces thresholds (90% lines/statements/functions, 85% branches).
- **Component tests:** every icon has its own test file with cases for default render,
  custom `size`, custom `color`, custom `className`, custom `style`, `viewBox` and
  `aria-hidden`.
- **Registry test:** `src/index.test.ts` discovers icon group directories dynamically,
  derives the expected sorted icon names and asserts that the barrel exports exactly
  those names as functions, every icon has a sibling `.test.tsx` file and every icon has
  a matching package subpath export. A missing, extra or renamed export fails this test.
- **Baseline:** the suite covers every icon and the registry; run `pnpm test` for the
  current file/test counts.

## Lint, format and type safety

- **Biome 2.6.11:** formatter with 2-space indentation, single quotes, `es5` trailing
  commas and always-on semicolons; recommended lint preset with `noSvgWithoutTitle`
  disabled (icons are decorative and carry `aria-hidden`). Import organization is turned
  off. The `files` scope covers `src/**/*`, `scripts/**/*`, root `*.json`, `*.md`,
  `*.yml` and `*.yaml`; unknown files are ignored. The `overrides` entry for `*.md`
  disables the formatter, so Markdown, including generated README blocks, is not
  formatted by Biome. The configuration schema version is 2.6.11.
- **Scripts:** `pnpm run check` runs `biome check .`; `pnpm run format` runs
  `biome format --write .`.
- **TypeScript:** the build compiles `src/` in strict mode; tests and `src/test-setup.ts`
  are excluded from `tsconfig.json`, so test files are transformed by Vitest rather than
  type-checked by the build. `pnpm run typecheck` uses `tsconfig.test.json` (`noEmit`) to
  typecheck source and test files together, and CI runs it before tests.

## CI/CD and release flow

`.github/workflows/ci.yml` defines one job on GitHub Actions (Ubuntu, Node 24 from
`.nvmrc`, pnpm 12 from `packageManager`, pnpm cache) with `contents: read` permissions:

- **`test`** runs on `push` to `main` and `pull_request` to `main`: checkout, pnpm
  setup, Node setup, `pnpm install --frozen-lockfile`, then `pnpm run generate:check`,
  `pnpm run check`, `pnpm run typecheck`, `pnpm run test:coverage` and `pnpm run build`.

`.github/workflows/publish.yml` is the only tag-triggered workflow and implements the
policy in [docs/RELEASING.md](docs/RELEASING.md). It runs on pushes of `v*` tags with a
non-cancelling `publish-${{ github.ref }}` concurrency group, a 30-minute timeout,
`persist-credentials: false` on checkout, SHA-pinned actions, workflow-level
`contents: read`, job-level `contents: write`, `checks: read` and `id-token: write`,
and `GH_TOKEN` scoped only to the steps that call `gh`. Before
publishing it verifies:

- the tag matches `vX.Y.Z` or `vX.Y.Z-rc.N` (`-rc.N` maps to the `next` dist-tag,
  stable to `latest`);
- the tag version equals `package.json` version and is not already published on npm;
- `CHANGELOG.md` has a `## [<version>]` section;
- the tagged commit is an ancestor of `main` and the `test` check is green on it;
- frozen install, `generate:check`, `check`, `typecheck`, `test:coverage` and `build`
  all pass;
- `dist/index.js` and `dist/index.d.ts` exist and the compiled exports match the
  subpath `exports` in `package.json`;
- the tarball ships `dist/index.js`, `dist/index.d.ts`, `package.json`, `README.md` and
  `LICENSE`, and its SHA-256 checksum is recorded.

It then publishes with `npm publish --provenance --access public --tag <dist-tag>`
using `NODE_AUTH_TOKEN` from the `NPM_TOKEN` repository secret, verifies that npm's
`gitHead` equals `GITHUB_SHA`, installs the published version with React 19 in a clean
temporary project to verify the exported icons, records release metadata in the job
summary, and creates a GitHub Release from the `CHANGELOG.md` section.

Releases are prepared through a `release/<issue>-X.Y.Z` pull request titled
`chore(release): X.Y.Z` containing the `package.json` version bump, the `CHANGELOG.md`
move from `[Unreleased]` to `## [X.Y.Z] - YYYY-MM-DD` and version references in docs.
After merge with green CI, an annotated `vX.Y.Z` tag is created on `main` and pushed
with explicit authorization; the tag triggers `publish.yml`. Release candidates use an
`X.Y.Z-rc.N` tag on `next` before the stable tag on `latest`. Rollback uses npm
dist-tags and `npm deprecate` followed by a fix-forward release; versions and tags are
never reused or unpublished.

## Design decisions and trade-offs

- **Per-icon files with a generated registry.** It lets icon pull requests add only
  `Name.tsx` and `Name.test.tsx` without touching shared barrel or export lists, so
  icons can be developed in parallel without merge conflicts. The cost is that generated
  files must be refreshed with `pnpm run generate`, and CI enforces `generate:check`.
- **Subpath exports plus root barrel.** Consumers can either import from the root or use
  per-icon paths for smaller bundles and clearer dependency graphs.
- **Single source of truth in `src/icons`.** Readme icon lists, component descriptions
  and export maps all derive from the icon source files and their JSDoc comments.
- **Decorative defaults.** `aria-hidden="true"` is the default so icons do not add noise
  to assistive technology unless callers opt in to a label.
- **ESM-only build.** Matches modern bundlers and React 19 projects; consumers on
  CommonJS-only tooling are not supported.

## Project tooling

`.opencode/opencode.json` configures OpenCode for this repository with the shared
raulmoracode plugin set and the remote skills catalog at
`https://skills.raulmoracode.com`. It has no effect on the published package.

## Known limitations

- The generator hardcodes the three icon groups and the README marker IDs; a new group
  needs a script and README marker update.
- There is no icon demo or visual test application in the repository.
- The library targets React 19 only and has no framework-agnostic or sprite/font output.
- Publishing depends on the `NPM_TOKEN` secret and on a maintainer pushing a `v*` tag
  for a commit already on `main` with the `test` check green; the `publish` job does not
  run on pull requests.
- The `publish.yml` workflow has not been executed end-to-end until the first tagged
  release under the new policy.
