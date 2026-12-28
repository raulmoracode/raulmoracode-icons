# Contributing to @raulmoracode/icons

Thanks for taking the time to contribute. This guide covers the local setup, coding
conventions, how to add or update an icon, and the Git workflow used in this repository.

## Before you start

- Search the existing issues and pull requests before opening a new one.
- By participating you agree to follow the [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
- Security vulnerabilities must never be reported in a public issue. Follow
  [SECURITY.md](SECURITY.md) and use GitHub private vulnerability reporting.
- Keep each pull request focused on one logical change. Split unrelated work into
  separate issues and pull requests.

## Requirements

- Node.js 24 (pinned in `.nvmrc`; the version used in CI).
- pnpm 12 (`packageManager` in `package.json`; the version used in CI). The repository tracks `pnpm-workspace.yaml` and
  `pnpm-lock.yaml`; use pnpm rather than npm or yarn so the lockfile stays in sync.
- Git and a GitHub account.

## Local setup

```bash
git clone https://github.com/raulmoracode/raulmoracode-icons.git
cd raulmoracode-icons
pnpm install
```

## Scripts

| Command | What it does |
| --- | --- |
| `pnpm run build` | Cleans `dist/` and compiles `src/` with `tsc` (ESM JavaScript, `.d.ts`, declaration maps). |
| `pnpm run generate` | Regenerates `src/index.ts`, `package.json` `exports` and the generated blocks in `README.md`. |
| `pnpm run generate:check` | Verifies generated files are up to date without writing; fails on drift. Runs in CI. |
| `pnpm run check` | Runs Biome lint and format checks. |
| `pnpm run typecheck` | Typechecks source and test files with `tsconfig.test.json`. |
| `pnpm run format` | Formats files with Biome (`biome format --write .`). |
| `pnpm test` | Runs the Vitest suite once. |
| `pnpm run test:coverage` | Runs Vitest with V8 coverage thresholds. |
| `pnpm run test:watch` | Runs Vitest in watch mode. |
| `pnpm run prepublishOnly` | Runs the build before publishing; npm triggers it automatically during `npm publish`. |

Before opening a pull request, run the same checks as CI:

```bash
pnpm run generate:check
pnpm run check
pnpm run typecheck
pnpm run test:coverage
pnpm run build
```

## Project layout

- `src/icons/enterprise/` - filled company/product logos (`Apple`, `Github`, `OpenCode`).
- `src/icons/so/` - filled operating-system logos (`Linux`, `Windows`).
- `src/icons/common/` - general UI icons (`Copy`, `CopyCheck`, `Create`, `Globe`, `Icon`,
  `Language`, `Light`, `Link`, `Mail`, `Palette`, `Plugin`, `Repo`, `Share`, `Star`,
  `Website`, `X`).
- `src/types.ts` - the shared `IconProps` interface.
- `src/index.ts` - **generated** barrel of named exports.
- `src/index.test.ts` - registry test that checks the barrel matches icon files.
- `scripts/generate-registry.mjs` - registry and README generator.
- `package.json` - scripts, dependencies and the **generated** `exports` map.
- `README.md` - user docs containing **generated** usage and icon blocks.
- `dist/` - build output (gitignored).
- `.github/workflows/ci.yml` - CI checks on pushes to `main` and pull requests.
- `.github/workflows/publish.yml` - tag-triggered npm publish workflow with release gates.
- `docs/RELEASING.md` - release policy, publish gates, checklist and rollback.

See [ARCHITECTURE.md](ARCHITECTURE.md) for the full architecture.

## Code style

- Biome 2.6.11 is the formatter and linter. Its configuration in `biome.json` enforces
  2-space indentation, single quotes, semicolons and `es5` trailing commas. Markdown
  files are excluded from formatting via the `*.md` override in `biome.json`.
- Use TypeScript with strict typing. Icon components are named function exports; do not
  use default exports.
- Keep code comments rare and meaningful; describe intent or constraints rather than
  restating the code.
- Write documentation, commit subjects and pull request descriptions in English.

Run `pnpm run format` before committing and `pnpm run check` to verify.

### Generated files: do not edit by hand

Never edit these files manually:

- `src/index.ts`
- the `exports` map in `package.json`
- the blocks between `<!-- usage:start -->` / `<!-- usage:end -->` and
  `<!-- icons-<group>:start -->` / `<!-- icons-<group>:end -->` in `README.md`

Change the icon source files (or `scripts/generate-registry.mjs` when changing the
generator) and run `pnpm run generate`. CI runs `pnpm run generate:check` and fails when
the generated files are stale.

## Adding or updating an icon

1. Pick the group directory under `src/icons/` (`enterprise`, `so` or `common`).
2. Create `src/icons/<group>/<Name>.tsx`. The file must export a named function with
   exactly the same name as the file, for example `export function Mail(`. Follow an
   existing icon:

   ```tsx
   import type { IconProps } from '../../types.js';

   export function Example({
     size = 24,
     color = 'currentColor',
     className,
     style,
     ...props
   }: IconProps) {
     return (
       <svg
         width={size}
         height={size}
         viewBox="0 0 24 24"
         fill="none"
         stroke={color}
         strokeWidth="2"
         strokeLinecap="round"
         strokeLinejoin="round"
         className={className || 'size-4'}
         style={style}
         aria-hidden="true"
         {...props}
       >
         {/* paths */}
       </svg>
     );
   }
   ```

   Stroke icons use `fill="none"` with `stroke={color}`; filled icons use
   `fill={color}` with no stroke. When no `className` is passed, use a Tailwind fallback
   class such as `size-4`.
3. If the icon name is not self explanatory, add a single-line JSDoc comment at the top
   of the file, for example `/** Envelope */`. It becomes the icon description in the
   README and must be the first JSDoc block in the file.
4. Add `src/icons/<group>/<Name>.test.tsx` following an existing test (for example
   `src/icons/common/Copy.test.tsx`). Cover default render, custom `size`, `color`,
   `className`, `style`, the icon's `viewBox` and `aria-hidden="true"`.
5. Run `pnpm run generate`. This updates `src/index.ts`, the `exports` map in
   `package.json` and the README blocks. Commit those generated changes together with the
   icon and test files.
6. Run `pnpm run generate:check`, `pnpm run check`, `pnpm run typecheck`,
   `pnpm run test:coverage` and `pnpm run build`.

Two icons can be added in parallel branches without conflicting because they do not edit
shared registration files by hand; the generator resolves the registration after merge.

### Adding a new icon group

The generator has a hardcoded `GROUPS` list. To add a new group, extend `GROUPS` in
`scripts/generate-registry.mjs`, create `src/icons/<group>/`, add at least one icon and
its test, add the matching `<!-- icons-<group>:start -->` and
`<!-- icons-<group>:end -->` markers to `README.md`, and run `pnpm run generate`.

## Branch naming and commits

Start every branch from an updated `main`. The repository uses the full workflow naming
format:

```text
<prefix>/<issue-number>-<short-slug>
```

Use lowercase letters, digits and hyphens, keep the whole name at 50 characters or fewer,
and stay focused on one change. Common prefixes: `feat/` (new icon or feature), `fix/`
(bug fix), `docs/` (documentation), `chore/` (maintenance), `refactor/`, `test/`, `ci/`,
`build/`, `perf/`, `style/`. Example: `feat/42-add-mail-icon`.

Release branches are the exception: `release/<issue-number>-X.Y.Z` keeps the version dots
(for example `release/120-2.0.0`) and carries one release PR titled
`chore(release): X.Y.Z`. Release candidates are cut from that same release PR by tagging
`vX.Y.Z-rc.N`; no separate changelog or version commit is made for the RC.

Commits use Conventional Commits with the same prefix:

```text
feat: add Mail icon
docs: expand README with full project guide
fix: correct Mail icon path
```

- Use the imperative mood and do not end the subject with a period.
- Keep the subject short and specific; the repository's history averages about 35
  characters.
- Reference issues in the footer (`Closes #N` for issues the pull request closes,
  `Refs #N` for related issues that stay open), not in the subject line.
- Add a body only when the reason, trade-off or context is not obvious from the diff.

## Pull requests

Open pull requests against `main`. Title and branch share the same prefix
(`docs: ...` for `docs/...`). The repository follows the catalog PR structure, using
sections that fit the change:

- **Summary** - what changes and what a reviewer will see.
- **Motivation** - the problem or request; include `Closes #N`.
- **Implementation** - the files and non-obvious decisions.
- **Scope** - what was deliberately left out.
- **Testing and validation** - commands actually run and their real results; state what
  was not run.
- **Acceptance criteria** - checked boxes from the issue.
- **Security and compatibility** - auth, secrets, public API, dependency or packaging
  impact, or "none".
- **Risks and limitations** - anything a reviewer should watch.
- **Related work** - linked issues and follow-up issues.

Label the issue and pull request using the repository's catalog labels:

- one `type:<kind>` matching the title prefix (`type:feat`, `type:fix`, `type:docs`,
  `type:chore`, ...);
- zero to two `area:` labels that match the touched surface (`area:configuration`,
  `area:security`, ...);
- `risk:consequential` or `risk:sensitive` only for higher-risk changes (never both);
- marks (`breaking-change`, `needs-migration`, `ai-assisted`) only when the diff or a
  declaration supports them.

Every required CI check (`generate:check`, `check`, `typecheck`, `test:coverage`,
`build`) must pass before merge. Do not change generated files or push unrelated changes
to make checks pass.

## Issues

When opening an issue, include what you expected and what happened, the package version,
React version and the smallest reproduction you can provide. For a new icon request,
include the icon name, the intended group and source/reference artwork or a description
of the glyph. Use the issue type prefix in the title (`feat:`, `fix:`, `docs:`,
`chore:`).

## Releases (maintainers)

Releases follow [docs/RELEASING.md](docs/RELEASING.md). In short:

1. Document notable changes under `## [Unreleased]` in `CHANGELOG.md` as they merge.
2. Prepare a release PR on `release/<issue>-X.Y.Z` titled `chore(release): X.Y.Z`:
   - bump `package.json` version following Semantic Versioning (the version is derived
     from the public contract: breaking -> MAJOR, backward-compatible capability ->
     MINOR, behavior fix -> PATCH);
   - move `[Unreleased]` to `## [X.Y.Z] - YYYY-MM-DD`, leave `Unreleased` empty and
     update the comparison links;
   - update version references in the docs (`README.md`, `AGENTS.md`,
     `ARCHITECTURE.md`, `CONTRIBUTING.md`, `SECURITY.md`, `docs/RELEASING.md`).
3. Merge the release PR with green CI. Pushing tags requires explicit authorization:
   create the annotated tag `vX.Y.Z` on the release commit on `main` and push it.
4. `.github/workflows/publish.yml` then validates the tag, version, CHANGELOG section,
   main ancestry and green `test` check, runs `generate:check`, `check`, `typecheck`,
   `test:coverage` and `build`, verifies the build and tarball contents, publishes to
   npm with provenance (`latest` for stable, `next` for `X.Y.Z-rc.N`), checks npm
   `gitHead` and a clean install, and creates a GitHub Release from the changelog
   section.

Major releases are published first as a release candidate (`vX.Y.Z-rc.N` tag, `next`
dist-tag), installed and validated from npm, and only then published as stable on
`latest`. Never reuse a version, move a tag or unpublish; for rollback move the dist-tag
back to the previous good version, deprecate the bad version with an actionable message
and fix forward. Do not publish manually outside the tag-triggered workflow.

## Security

Do not open a public issue or pull request for a vulnerability. Report it privately as
described in [SECURITY.md](SECURITY.md).

## License

By contributing, you agree that your contributions are licensed under the repository's
MIT license. See [LICENSE](LICENSE).
