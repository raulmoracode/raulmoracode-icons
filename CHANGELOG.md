# Changelog

All notable changes to `@raulmoracode/icons` are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and
this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

> Release tags follow the repository history: `v1.1.0` (2026-09-24) was tagged before
> `v1.0.1` (2026-10-01) and `v1.0.2` (2026-10-02). Entries are listed newest first by
> release date.

## [Unreleased]

Nothing pending yet.

## [2.0.0] - 2026-12-24

### Added

- OpenCode project configuration in `.opencode/opencode.json` with the raulmoracode
  plugin set and the skills catalog (`https://skills.raulmoracode.com`) (#25).
- `Repo` icon (#41).
- `Link` icon, replacing `Chain` (#41).
- Release policy in `docs/RELEASING.md` with SemVer rules, `latest`/`next` channels,
  immutable release identity and rollback guidance (#39).
- Gated tag-triggered `.github/workflows/publish.yml` that validates tag, package
  version, unpublished version, CHANGELOG section, main ancestry and green CI, verifies
  build and tarball contents, publishes with provenance to `latest`/`next`, checks npm
  `gitHead` and a clean install, and creates a GitHub Release (#39).
- Full project documentation set: expanded `README.md`, `ARQUITECTURA.md`,
  `CONTRIBUTING.md`, `AGENTS.md`, `SECURITY.md` and `CHANGELOG.md` (#32, #33, #34, #35,
  #36, #37).

### Changed

- `Website`, `Star`, `Github` and `Mail` icons updated with new filled SVG artwork
  (#41).
- Versioning re-baselined at `2.0.0` under the release policy; `1.0.2` is the frozen
  last stable 1.x release for rollback.
- CI no longer publishes directly from `ci.yml`; tags are handled only by
  `publish.yml` (#39).

### Removed

- **Breaking:** the `Chain` icon, its `Chain` export and the `@raulmoracode/icons/Chain`
  subpath export were removed. Use `Link` / `@raulmoracode/icons/Link` instead (#41).

### Migration from 1.x

- Replace `import { Chain } from "@raulmoracode/icons"` with
  `import { Link } from "@raulmoracode/icons"`.
- Replace the `@raulmoracode/icons/Chain` subpath with `@raulmoracode/icons/Link`.
- `1.0.2` remains installable as the last stable 1.x release; `2.0.0` is the new major
  line.

## [1.0.2] - 2026-10-02

### Added

- `Share` icon (#20).
- `X` icon (#21).

### Changed

- The icon registry is generated from `src/icons` by `scripts/generate-registry.mjs`
  instead of being maintained by hand. `pnpm run generate` rebuilds `src/index.ts`, the
  `package.json` `exports` map and the generated README blocks, and
  `pnpm run generate:check` verifies they are current in CI (#22).

## [1.0.1] - 2026-10-01

### Added

- `Chain` icon (#16).
- `Website` icon (#17).
- `Mail` icon (#18).

### Changed

- Publishing moved from GitHub Packages to the public npm registry with public access
  and `publishConfig` pointing to `https://registry.npmjs.org` (#15).

### Removed

- IconLab demo app and the `dev`/`dev:build` scripts were removed so the package ships
  icons only. No dependencies were removed because Vite remains in use by Vitest (#14).

## [1.1.0] - 2026-09-24

### Added

- `Globe` icon (#9).
- `Copy` icon (#10).
- `CopyCheck` icon (#11).
- IconLab visual testing environment with a Vite dev script and dependency (#8, #2).
- pnpm workspace and lockfile support for local development and CI.

### Changed

- `Apple`, `Github`, `Linux` and `Windows` icons switched from stroke to filled
  rendering, with path validation fixes for each icon (#4, #5, #6, #7).
- README updated with the `Globe`, `Copy` and `CopyCheck` icons (#12).

## [1.0.0] - 2026-09-21

### Added

- Initial release with the `Apple`, `Github`, `Linux`, `Windows` and `Star` icon
  components.
- TypeScript ESM build producing `dist/` output with type declarations.
- Vitest, jsdom and Testing Library test suite for icon components and index exports.
- Biome linting and formatting configuration.
- GitHub Actions CI workflow that runs checks and publishes tagged releases.

[Unreleased]: https://github.com/raulmoracode/raulmoracode-icons/compare/v2.0.0...HEAD
[2.0.0]: https://github.com/raulmoracode/raulmoracode-icons/compare/v1.0.2...v2.0.0
[1.0.2]: https://github.com/raulmoracode/raulmoracode-icons/releases/tag/v1.0.2
[1.0.1]: https://github.com/raulmoracode/raulmoracode-icons/releases/tag/v1.0.1
[1.1.0]: https://github.com/raulmoracode/raulmoracode-icons/releases/tag/v1.1.0
[1.0.0]: https://github.com/raulmoracode/raulmoracode-icons/releases/tag/v1.0.0
