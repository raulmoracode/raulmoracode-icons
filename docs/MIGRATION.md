# Migrating from 1.x to 2.0.0

`2.0.0` starts the new `@raulmoracode/icons` release line under the policy in
[docs/RELEASING.md](RELEASING.md). It contains one breaking API change: the `Chain`
icon was renamed to `Link`.

`1.0.2` remains available on npm as the last stable 1.x release for rollback.

## Breaking change: `Chain` → `Link`

The `Chain` component, its `Chain` named export and the `@raulmoracode/icons/Chain`
subpath were removed. Replace them with `Link`:

```tsx
// Before (1.x)
import { Chain } from "@raulmoracode/icons";
import { Chain } from "@raulmoracode/icons/Chain";

// After (2.0.0)
import { Link } from "@raulmoracode/icons";
import { Link } from "@raulmoracode/icons/Link";
```

No other icon was renamed. The full export list is in
[README.md](../README.md#available-icons).

## Other changes in 2.0.0

- Added: `Repo` icon (`@raulmoracode/icons/Repo`, filled 24×24).
- Added: `Link` icon (filled 24×24) replacing `Chain`.
- Updated artwork: `Website`, `Star`, `Github` and `Mail` now use filled SVG paths;
  `Github` uses a 16×16 viewBox and `Website`/`Mail`/`Star` use 24×24.
- `Link` uses `fill` instead of `stroke` for its color. All icons still default to
  `size = 24`, `color = 'currentColor'`, `aria-hidden="true"` and the same `IconProps`.
- Release tooling and documentation added: `docs/RELEASING.md`, gated publish workflow,
  TypeScript declaration verification, expanded project docs.

## Upgrade checklist

1. Update the dependency:

   ```bash
   pnpm add @raulmoracode/icons@2.0.0
   ```

2. Replace every `Chain` import and `@raulmoracode/icons/Chain` subpath with `Link` /
   `@raulmoracode/icons/Link`.
3. Run your typecheck, tests and build; search for any remaining `Chain` imports.
4. If your UI relied on the old stroke rendering of `Chain`, `Website`, `Star` or
   `Mail`, visually check those icons after upgrading.

## Rollback

If you need to stay on 1.x, install the frozen release:

```bash
pnpm add @raulmoracode/icons@1.0.2
```

Published versions and tags are immutable. See [CHANGELOG.md](../CHANGELOG.md) for the
complete history, including the legacy `v1.1.0` tag that was never published to npm and
the older npm `1.0.0` artifact relationship.
