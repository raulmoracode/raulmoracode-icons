# 0001 — Rename `Chain` icon to `Link`

- **Status:** Accepted
- **Date:** 2026-12-24
- **Scope:** Public icon API and release `2.0.0`

## Context

The icon accepted from the icon set refresh is a chain-link glyph. The previous `Chain`
icon used stroke artwork and the name `Chain`; the new artwork is a filled 24×24 SVG and
the user requested the name `Link`. The package exports every icon as a named export and
as a subpath export generated from the icon file name.

Keeping both names would leave duplicate glyphs, duplicate subpath entries and two
competing public names. The package is preparing a major `2.0.0` release, which allows a
breaking rename to be released cleanly.

## Decision

Rename the component/file/test from `Chain` to `Link`, regenerate the barrel, package
`exports` and README blocks, and remove the `Chain` export and
`@raulmoracode/icons/Chain` subpath. Document the change in `CHANGELOG.md` and
`docs/MIGRATION.md`.

## Consequences

- **Breaking for 1.x consumers:** imports of `Chain` or `@raulmoracode/icons/Chain` must
  change to `Link` or `@raulmoracode/icons/Link`; released as major `2.0.0`.
- **Positive:** one canonical public name matching the new artwork; generated registry
  and docs stay single-source.
- **Migration:** documented in `docs/MIGRATION.md` and changelog; `1.0.2` remains
  available as the last 1.x release for rollback.

## Alternatives considered

- **Keep `Chain` and add `Link` alias:** rejected because it duplicates glyphs, subpath
  exports and public API surface with no clear deprecation window.
- **Deprecate `Chain` in a minor release first:** rejected because the repository is
  already cutting `2.0.0` as a clean major release line; carrying a deprecated alias adds
  maintenance cost for no consumer benefit at this size.
