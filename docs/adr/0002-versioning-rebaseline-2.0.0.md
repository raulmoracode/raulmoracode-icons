# 0002 — Versioning re-baseline at `2.0.0`

- **Status:** Accepted
- **Date:** 2026-12-24
- **Scope:** Release/versioning policy for the package

## Context

The legacy 1.x history did not consistently tie git tags to npm publications:

- `v1.0.0` was tagged on 2026-09-21 but npm `1.0.0` was published on 2026-09-29 from a
  different commit (`ba454a0`), not the tagged `caa4ca5`.
- `v1.1.0` was tagged on 2026-09-24 but never published to npm.
- npm only ever published `1.0.0`, `1.0.1` and `1.0.2`; `1.0.1` and `1.0.2` match their
  tags and `gitHead`.

The repository now follows the release model used by `@raulmoracode/create`: immutable
version identity, gated tag-triggered publishing, `latest`/`next` channels, changelog
per release and fix-forward rollback.

## Decision

Start a clean release line at `2.0.0` under the policy in `docs/RELEASING.md`:

- Keep existing git tags and npm versions untouched; never move tags, unpublish or reuse
  versions.
- Freeze `1.0.2` as the last stable 1.x release for rollback.
- Record the legacy tag/npm discrepancies in `CHANGELOG.md` and `docs/RELEASING.md` rather
  than rewriting history.
- Publish future releases from `package.json` version + annotated `vX.Y.Z` tag on `main`
  through `.github/workflows/publish.yml`; major releases go through an RC on `next`.

## Consequences

- Consumers see a clean major release with a documented migration path.
- Old tags remain as historical records, including `v1.1.0`, which stays unpublished and
  is not backfilled.
- Every future release requires a release PR, green CI, annotated tag and explicit
  authorization to push/publish.
- Rollback uses npm dist-tags, `npm deprecate` and a fix-forward release.

## Alternatives considered

- **Rewrite or delete old tags / unpublish 1.x versions:** rejected because published
  versions and tags are immutable public records and npm `gitHead` provenance links
  depend on them.
- **Continue 1.x line from the messy history:** rejected because ownership and
  provenance would remain ambiguous and the repository already has the governed release
  pipeline needed for a clean major.
