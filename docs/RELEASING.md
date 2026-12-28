# Releasing `@raulmoracode/icons`

This document is the authoritative policy for versions, releases, publishing and
rollback of the package. The publish workflow and `CHANGELOG.md` enforce it. It follows
the same release model as [`@raulmoracode/create`](https://github.com/raulmoracode/raulmoracode-create).

## 1. SemVer is the contract

| Change | Version bump |
| --- | --- |
| Breaks the contract: removes or renames exports, changes props or rendering behavior in a breaking way, or changes the supported React/ESM contract | MAJOR |
| New backward-compatible capability: new icon, new export or optional prop/feature | MINOR |
| Fixes existing behavior without adding capabilities | PATCH |

The classification comes from the real diff and the public contract, not from the
commit prefix. When in doubt, choose the higher version and justify it in the
changelog.

## 2. Cadence and channels

- One planned release per coherent cut (weekly or per milestone), never per PR or
  commit. Changes accumulate under `## [Unreleased]` in `CHANGELOG.md`.
- A hotfix is only for a visible, bounded regression in the latest published line:
  only the fix, never features or refactors.
- Do not publish two versions on the same day unless it is a real hotfix.
- Dist-tags:
  - `latest`: stable releases only (`X.Y.Z`).
  - `next`: pre-releases (`X.Y.Z-rc.N`). A pre-release tag never updates `latest`.
- A major release (e.g. `2.0.0`) is first published as an RC on `next`, validated by
  installing it from npm, and then published as stable on `latest`.

## 3. Immutable release identity

A release has exactly one identity:

- version `X.Y.Z` in `package.json` (single source of truth),
- annotated tag `vX.Y.Z` on a commit of `main`,
- section `## [X.Y.Z] - YYYY-MM-DD` in `CHANGELOG.md`,
- the same artifact built once in CI.

Never reuse a version, move a tag or overwrite a tarball. A mistake is fixed with a new
version.

## 4. Branch, PR and commit convention

- Branch: `release/<issue>-X.Y.Z`.
- One release pull request titled `chore(release): X.Y.Z` containing:
  - the version bump in `package.json`,
  - `CHANGELOG.md`: move `[Unreleased]` to `[X.Y.Z] - YYYY-MM-DD`, leave `Unreleased`
    empty, update the comparison links,
  - version references in docs (`README.md`, `AGENTS.md`, `ARCHITECTURE.md`,
    `CONTRIBUTING.md`, `SECURITY.md`, this document).
- After the PR is merged to `main` with CI green: create the annotated tag `vX.Y.Z` on
  that commit and push it. Pushing the tag and publishing require explicit
  authorization.

## 5. Publish workflow gates

`.github/workflows/publish.yml` refuses to publish unless all of these hold. CI and
publish use Node.js 24 from `.nvmrc` and pnpm 12.30.1 from `packageManager`.

1. The tag matches `vX.Y.Z` or `vX.Y.Z-rc.N`.
2. The tag and `package.json` report the same version.
3. The version does not already exist on npm.
4. `CHANGELOG.md` contains a `## [<version>]` section.
5. The tagged commit is an ancestor of `main` and the required CI check (`test`) is
   green on that commit.
6. Frozen install, `pnpm audit --audit-level=high`, `generate:check`, `check`,
   `typecheck`, `test:coverage` and `build` pass; `dist/index.js` and `dist/index.d.ts`
   exist and the compiled exports match the subpath exports in `package.json`.
7. The tarball ships `dist/index.js`, `dist/index.d.ts`, `package.json`, `README.md`
   and `LICENSE`; the tarball SHA-256 is recorded.
8. The package is published with `--provenance --access public` and `--tag latest`
   (stable) or `--tag next` (pre-release).
9. After publishing: `gitHead` on npm equals the tagged commit, and a clean install
   from npm with React 19 imports the package and exports every icon listed in its
   `package.json` `exports`.
10. The job summary records version, tag, commit, tarball checksum, dist-tag and
    result, and a GitHub Release is created from the changelog section.

`.github/workflows/ci.yml` runs `pnpm audit --audit-level=high`, `generate:check`,
`check`, `typecheck`, `test:coverage` and `build` on pushes to `main` and pull requests.
Tags are handled only by `publish.yml`.

## 6. Checklist

Use Node.js 24 and pnpm 12 (pinned by `.nvmrc` and `packageManager`).

```bash
# 1. Prepare the release on a branch (release/<issue>-X.Y.Z)
#    - bump package.json version
#    - move [Unreleased] to [X.Y.Z] - YYYY-MM-DD in CHANGELOG.md
#    - update version references in docs
pnpm audit --audit-level=high
pnpm run generate:check
pnpm run check
pnpm run typecheck
pnpm run test:coverage
pnpm run build
# 2. Open the release PR, wait for green CI, merge it
# 3. Tag and push (explicit authorization required)
git fetch origin
git switch main && git pull --ff-only
git tag -a vX.Y.Z -m "vX.Y.Z"
git push origin vX.Y.Z
# 4. Watch the publish workflow and verify the release
gh run list --workflow publish.yml --limit 1
npm view @raulmoracode/icons@X.Y.Z version dist-tags gitHead
npm view @raulmoracode/icons dist-tags
```

For a release candidate, publish `X.Y.Z-rc.N` first (tag `vX.Y.Z-rc.N`), install it
from `next`, validate it, then repeat the stable step with `vX.Y.Z`.

## 7. Post-release verification

- Confirm `npm view @raulmoracode/icons@X.Y.Z dist-tags`, `gitHead` and the tarball.
- Confirm the previous version is still installable.
- Confirm the GitHub Release carries the changelog notes.
- Confirm the clean-install smoke test in the publish run succeeded.

## 8. Rollback

Never unpublish and never reuse a version: the history stays in the tag, the changelog
and npm.

1. Point `latest` back to the previous good version:

   ```bash
   npm dist-tag add @raulmoracode/icons@<previous> latest
   ```

2. Deprecate the bad version with an actionable message:

   ```bash
   npm dist-tag rm @raulmoracode/icons@<bad> latest   # if it still points there
   npm deprecate @raulmoracode/icons@<bad> "Use <previous>; fixed in <next>."
   ```

3. Fix forward and publish a new version with the appropriate bump.

For a bad pre-release, move `next` to the previous RC or to the stable release with
`npm dist-tag add`, and deprecate the bad RC.

## 9. Current policy state

- `2.1.0` is the current stable release under this policy: it continues the 2.x release
  line started at `2.0.0` and adds the new icon set (see `CHANGELOG.md`; the 2.0.0
  re-baseline is recorded in [ADR 0002](adr/0002-versioning-rebaseline-2.0.0.md)).
- `1.0.2` is frozen as the last stable 1.x release for rollback; no new features are
  planned on 1.x.
- The legacy history is recorded and not rewritten: the `v1.1.0` git tag was never
  published to npm, and npm `1.0.0` was published from commit `ba454a0` rather than
  matching the `v1.0.0` tag (`caa4ca5`). Existing tags and npm versions `1.0.0`–`1.0.2`
  remain untouched; `1.1.0` is not published retroactively.
