# @raulmoracode/icons

React 19 SVG icon components for RaulMoraCode projects. ESM with TypeScript
declarations and no runtime dependencies.

## Install

```bash
npm install @raulmoracode/icons
```

Requires React 19 (`peerDependencies: ^19.0.0`), an ESM-aware bundler or runtime, and
Node.js 24 or newer (`engines.node: >=24`). TypeScript is optional; declaration files are
included.

## Usage

<!-- usage:start -->
```tsx
import { Apple, Github } from "@raulmoracode/icons";
import { Linux, Windows } from "@raulmoracode/icons";
import { Copy, CopyCheck, Globe, Link, Mail, Repo, Share, Star, Website, X } from "@raulmoracode/icons";

function App() {
  return (
    <div>
      <Apple size={24} />
      <Github size={24} />
      <Linux size={24} />
      <Windows size={24} />
      <Copy size={24} />
      <CopyCheck size={24} />
      <Globe size={24} />
      <Link size={24} />
      <Mail size={24} />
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

Import one icon through its subpath:

```tsx
import { Mail } from "@raulmoracode/icons/Mail";
```

## Available Icons

### Enterprise

<!-- icons-enterprise:start -->
- `Apple` - Apple logo
- `Github` - GitHub logo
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
- `Globe` - Globe with meridians
- `Link` - Chain link
- `Mail` - Envelope
- `Repo` - Repository book
- `Share` - Upload arrow with tray
- `Star` - Five-pointed star
- `Website` - Browser window
- `X` - Cross
<!-- icons-common:end -->

All icons inherit `currentColor` by default.

## Props

`IconProps` extends `React.SVGAttributes<SVGSVGElement>` and is exported from the
package root:

```ts
import type { IconProps } from "@raulmoracode/icons";

interface IconProps extends React.SVGAttributes<SVGSVGElement> {
  size?: number | string;
  color?: string;
}
```

- `size` (default `24`): sets `width` and `height`.
- `color` (default `'currentColor'`): fill for filled icons, stroke for stroke icons.
- `className`: defaults to the icon's Tailwind fallback (usually `size-4`; `Apple` uses
  `size-4 shrink-0`).
- `style`: inline style for the `<svg>`.
- Any other SVG prop is forwarded to the `<svg>`, including `role`, ARIA and event
  handlers.

Each icon uses the `viewBox` of its artwork (`0 0 24 24` for most, `0 0 16 16` for
`Github`, `0 0 448 512` for `Linux`) and renders with `aria-hidden="true"` by default.

## Accessibility

Icons are decorative by default. When an icon carries meaning on its own, expose it and
give it a name:

```tsx
<Mail aria-hidden={false} role="img" aria-label="Messages" />
```

## Migrating from 1.x

`Chain` was removed in `2.0.0`; use `Link` and `@raulmoracode/icons/Link`. See
[docs/MIGRATION.md](docs/MIGRATION.md).

## Development

Setup, scripts, icon contributions and releases are documented in
[CONTRIBUTING.md](CONTRIBUTING.md) and [ARCHITECTURE.md](ARCHITECTURE.md). Release
history is in [CHANGELOG.md](CHANGELOG.md).

## License

MIT
