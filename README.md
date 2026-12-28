# @raulmoracode/icons

React icon library for RaulMoraCode projects. It ships focused SVG icon components
written in TypeScript, built as ESM with type declarations, and published to npm as
`@raulmoracode/icons`.

- **React 19 ready:** icon components are typed with the SVG props from React.
- **Tree-shakeable:** named imports from the package root or individual subpath imports
  such as `@raulmoracode/icons/Mail`, with `"sideEffects": false` in `package.json`.
- **Zero runtime dependencies:** `react` is a peer dependency only.
- **Generated catalog:** the barrel file, `package.json` subpath exports and the icon
  blocks in this README are generated from `src/icons` and checked in CI.
- **Consistent defaults:** `viewBox` sized to each artwork, `currentColor`,
  decorative by default.

## Requirements

- React 19 (`peerDependencies` declares `^19.0.0`).
- An ESM-aware bundler or runtime. The package is published as native ESM
  (`"type": "module"`).
- TypeScript is optional; declaration files are included.
- Node.js 24 or newer for install/build tooling (`engines.node` declares `>=24`; CI and
  release tooling use Node 24 from `.nvmrc`).

## Installation

```bash
npm install @raulmoracode/icons
```

```bash
pnpm add @raulmoracode/icons
```

```bash
yarn add @raulmoracode/icons
```

## Usage

<!-- usage:start -->
```tsx
import { Apple, Github, OpenCode } from "@raulmoracode/icons";
import { Linux, Windows } from "@raulmoracode/icons";
import { Copy, CopyCheck, Create, Globe, Icon, Language, Light, Link, Mail, Palette, Plugin, Repo, Share, Star, Website, X } from "@raulmoracode/icons";

function App() {
  return (
    <div>
      <Apple size={24} />
      <Github size={24} />
      <OpenCode size={24} />
      <Linux size={24} />
      <Windows size={24} />
      <Copy size={24} />
      <CopyCheck size={24} />
      <Create size={24} />
      <Globe size={24} />
      <Icon size={24} />
      <Language size={24} />
      <Light size={24} />
      <Link size={24} />
      <Mail size={24} />
      <Palette size={24} />
      <Plugin size={24} />
      <Repo size={24} />
      <Share size={24} />
      <Star size={24} />
      <Website size={24} />
      <X size={24} />
    </div>
  );
}
```
<!-- usage:end -->

Each icon can also be imported individually to keep your bundle small:

```tsx
import { Mail } from "@raulmoracode/icons/Mail";
```

Every icon has a matching subpath export named after its component, for example
`@raulmoracode/icons/Apple`, `@raulmoracode/icons/Mail` or `@raulmoracode/icons/X`.
The `exports` map in `package.json` is generated, so new icons become available as
subpath imports after running `pnpm run generate`.

## Available Icons

The icon lists and the usage example above are generated from `src/icons` by
`pnpm run generate`. Add the icon file and run the command, do not edit those blocks by hand.

Icons are grouped by purpose:

- **Enterprise:** company and product logos.
- **SO:** operating-system logos.
- **Common:** general UI glyphs.

The Enterprise icons (`Apple`, `Github`, `OpenCode`) and SO icons (`Linux`, `Windows`) as
well as `Language`, `Link`, `Mail`, `Repo`, `Star` and `Website` use filled paths;
`Copy`, `CopyCheck`, `Create`, `Globe`, `Icon`, `Light`, `Palette`, `Plugin`, `Share`
and `X` use stroke-based paths.
Both styles inherit `currentColor` by default.

### Enterprise

<!-- icons-enterprise:start -->
- `Apple` - Apple logo
- `Github` - GitHub logo
- `OpenCode` - OpenCode logo
<!-- icons-enterprise:end -->

### SO

<!-- icons-so:start -->
- `Linux` - Linux logo
- `Windows` - Windows logo
<!-- icons-so:end -->

### Common

<!-- icons-common:start -->
- `Copy` - Overlapping pages
- `CopyCheck` - Copy with check
- `Create` - Pencil and ruler
- `Globe` - Globe with meridians
- `Icon` - Sticker face
- `Language` - Language selector
- `Light` - Light bulb
- `Link` - Chain link
- `Mail` - Envelope
- `Palette` - Color palette
- `Plugin` - Plugin unplug
- `Repo` - Repository book
- `Share` - Upload arrow with tray
- `Star` - Five-pointed star
- `Website` - Browser window
- `X` - Cross
<!-- icons-common:end -->

Descriptions come from the first JSDoc comment on an icon component, so adding or
improving a description is done in the icon source file before regenerating.

## Props

All icons accept the following props and extend
`React.SVGAttributes<SVGSVGElement>`, so any remaining SVG attribute is forwarded to the
rendered `<svg>` element:

```ts
interface IconProps extends React.SVGAttributes<SVGSVGElement> {
  size?: number | string;
  color?: string;
}
```

The `IconProps` type is exported from the package root for typing wrappers and custom
icon components:

```ts
import type { IconProps } from "@raulmoracode/icons";
```

| Prop | Type | Default | Behavior |
| --- | --- | --- | --- |
| `size` | `number \| string` | `24` | Sets both `width` and `height` on the `<svg>`. |
| `color` | `string` | `'currentColor'` | Used as `stroke` for stroke icons and as `fill` for filled icons. |
| `className` | `string` | Tailwind fallback | Applied to the `<svg>`. When omitted, each icon supplies its own Tailwind fallback class (usually `size-4`; `Apple` uses `size-4 shrink-0`). |
| `style` | `React.CSSProperties` | - | Inline style applied to the `<svg>`. |
| other SVG props | `React.SVGAttributes<SVGSVGElement>` | - | Forwarded to the `<svg>`, including event handlers, `role` and ARIA attributes. |

Every icon renders with a `viewBox` sized to its artwork (`0 0 24 24` for most icons,
`0 0 16 16` for `Github`, `0 0 448 512` for `Linux`, `0 0 512 512` for `Language` and
`0 0 240 300` for `OpenCode`) and `aria-hidden="true"`.

## Accessibility

Icons are decorative by default (`aria-hidden="true"`), which is the right choice when
text or another control already provides the accessible name.

When an icon carries meaning on its own, disable the default hidden state and add an
accessible name through the forwarded SVG props:

```tsx
<Mail aria-hidden={false} role="img" aria-label="Messages" />
```

Because `currentColor` is the default, icons inherit the surrounding text color unless
`color` is passed explicitly.

## Development

Prerequisites: Node.js 24 and pnpm 12 (pinned in `.nvmrc` and `packageManager`).
The repository tracks `pnpm-lock.yaml` and `pnpm-workspace.yaml`.

```bash
# Install dependencies
pnpm install

# Build the library into a cleaned dist/ with tsc
pnpm run build

# Check formatting and lint rules with Biome
pnpm run check

# Typecheck source and test files
pnpm run typecheck

# Format files with Biome
pnpm run format

# Run the Vitest suite once
pnpm test

# Run tests with V8 coverage thresholds
pnpm run test:coverage

# Run the Vitest suite in watch mode
pnpm run test:watch

# Regenerate src/index.ts, package.json exports and README generated blocks
pnpm run generate

# Verify the generated files are up to date (runs on CI)
pnpm run generate:check
```

### Adding a new icon

1. Create `src/icons/<group>/<Name>.tsx`. The component must be a named export matching
   the file name exactly, for example `export function Mail(`.
2. Add `src/icons/<group>/<Name>.test.tsx` next to it, following an existing icon test
   (render, custom `size`, `color`, `className`, `style`, `viewBox` and `aria-hidden`).
3. Add a single-line `/** Description */` JSDoc comment at the top of the file (before
   the imports) if the name is not self explanatory; it becomes the icon description in the
   README and must be the first JSDoc block in the file.
4. Run `pnpm run generate` and commit the regenerated files.

Never edit `src/index.ts`, the `exports` map in `package.json` or the generated README
blocks by hand. `pnpm run generate:check` runs on CI and fails when they are out of date.
Keeping them generated means an icon PR only adds `Icon.tsx` and `Icon.test.tsx`, so two
icons can be added in parallel without conflicting.

The generator itself lives in `scripts/generate-registry.mjs`. It scans the `enterprise`,
`so` and `common` groups, validates that each component name matches its file name and
rebuilds the three generated outputs in one pass. If you add a new icon group, the group
list in that script must be extended too.

## Testing and checks

- **Tests:** Vitest with `jsdom` and Testing Library (`@testing-library/jest-dom`). Every
  icon has its own test file, and `src/index.test.ts` verifies that every icon file is
  exported from the barrel exactly once as a component, has a sibling test file and has
  a matching package subpath export. `pnpm run test:coverage` enforces V8 coverage
  thresholds; `pnpm run typecheck` checks source and test files with TypeScript.
- **Lint and formatting:** Biome 2.6.11 with 2-space indentation, single quotes,
  semicolons and `es5` trailing commas. Markdown files are excluded from Biome formatting
  via the `*.md` override in `biome.json`.
- **Build:** `tsc` emits ESM JavaScript, `.d.ts` declarations and declaration maps into
  `dist/`.

The CI workflow in `.github/workflows/ci.yml` runs `pnpm install --frozen-lockfile`,
`pnpm run generate:check`, `pnpm run check`, `pnpm run typecheck`,
`pnpm run test:coverage` and `pnpm run build` for
pushes to `main` and pull requests to `main`. Releases are handled by the separate
tag-triggered `.github/workflows/publish.yml` workflow.

## Releases

Releases follow [Semantic Versioning](https://semver.org/) and the policy in
[docs/RELEASING.md](docs/RELEASING.md). Version bumps and release notes are prepared in
a `release/<issue>-X.Y.Z` pull request titled `chore(release): X.Y.Z`; after it merges
with CI green, an annotated `vX.Y.Z` tag is created on `main` (pushing tags requires
explicit authorization).

Pushing a tag starts `.github/workflows/publish.yml`, which validates the tag shape,
the `package.json` version, that the version is not already published, the matching
`CHANGELOG.md` section, main ancestry and green CI, runs the full check sequence,
verifies the build and tarball contents, publishes to npm with provenance to `latest`
(stable) or `next` (release candidates such as `X.Y.Z-rc.N`), verifies npm `gitHead`
and a clean install, and creates a GitHub Release from the changelog section. See
[CHANGELOG.md](CHANGELOG.md) for the release history.

## Project documentation

- [CONTRIBUTING.md](CONTRIBUTING.md) - setup, conventions and pull request workflow.
- [ARCHITECTURE.md](ARCHITECTURE.md) - how the package, generator, build and CI fit together.
- [docs/RELEASING.md](docs/RELEASING.md) - release policy, publishing gates and rollback.
- [docs/MIGRATION.md](docs/MIGRATION.md) - upgrading from 1.x to 2.0.0 (including `Chain` -> `Link`).
- [docs/adr/README.md](docs/adr/README.md) - architecture decision records.
- [CHANGELOG.md](CHANGELOG.md) - version history.
- [SECURITY.md](SECURITY.md) - how to report vulnerabilities privately.
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) - community expectations and reporting.
- [AGENTS.md](AGENTS.md) - repository instructions for AI coding agents.
- [LICENSE](LICENSE) - MIT license, Copyright (c) 2026 RaulMoraCode.
