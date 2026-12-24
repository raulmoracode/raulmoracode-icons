import { spawnSync } from 'node:child_process';
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const GENERATOR_SOURCE = join(REPO_ROOT, 'scripts', 'generate-registry.mjs');

const fixtures: string[] = [];

afterEach(() => {
  for (const fixture of fixtures.splice(0)) {
    rmSync(fixture, { recursive: true, force: true });
  }
});

const iconSource = (name: string, description?: string) =>
  `${description ? `/** ${description} */\n` : ''}export function ${name}() { return null; }\n`;

const DEFAULT_README = `# Fixture

## Usage

<!-- usage:start -->
old usage
<!-- usage:end -->

### Enterprise

<!-- icons-enterprise:start -->
old
<!-- icons-enterprise:end -->

### SO

<!-- icons-so:start -->
old
<!-- icons-so:end -->

### Common

<!-- icons-common:start -->
old
<!-- icons-common:end -->
`;

interface FixtureOptions {
  files?: Record<string, Record<string, string>>;
  readme?: string;
  exports?: Record<string, unknown>;
}

function setupFixture(options: FixtureOptions = {}) {
  const root = mkdtempSync(join(tmpdir(), 'icons-generator-'));
  fixtures.push(root);

  mkdirSync(join(root, 'scripts'), { recursive: true });
  cpSync(GENERATOR_SOURCE, join(root, 'scripts', 'generate-registry.mjs'));

  const files = options.files ?? {
    enterprise: { Apple: iconSource('Apple', 'Apple logo') },
    so: { Linux: iconSource('Linux', 'Linux logo') },
    common: { Widget: iconSource('Widget', 'Widget icon') },
  };

  for (const [group, icons] of Object.entries(files)) {
    const dir = join(root, 'src', 'icons', group);
    mkdirSync(dir, { recursive: true });
    for (const [name, source] of Object.entries(icons)) {
      const filename = name.endsWith('.tsx') ? name : `${name}.tsx`;
      writeFileSync(join(dir, filename), source);
    }
  }

  mkdirSync(join(root, 'src'), { recursive: true });
  writeFileSync(join(root, 'src', 'index.ts'), '');
  writeFileSync(
    join(root, 'package.json'),
    `${JSON.stringify(
      {
        name: '@fixture/icons',
        version: '1.0.0',
        exports: options.exports ?? {
          '.': {
            types: './dist/index.d.ts',
            import: './dist/index.js',
          },
        },
      },
      null,
      2
    )}\n`
  );
  writeFileSync(join(root, 'README.md'), options.readme ?? DEFAULT_README);

  return root;
}

function runGenerator(root: string, ...args: string[]) {
  return spawnSync(
    process.execPath,
    [join(root, 'scripts', 'generate-registry.mjs'), ...args],
    { cwd: root, encoding: 'utf8' }
  );
}

describe('generate-registry', () => {
  it('generates index, package exports and README blocks and is idempotent', () => {
    const root = setupFixture();

    const first = runGenerator(root);
    expect(first.status).toBe(0);
    expect(first.stdout).toContain(
      'Generated: src/index.ts, package.json, README.md'
    );

    const index = readFileSync(join(root, 'src', 'index.ts'), 'utf8');
    expect(index).toContain(
      "export { Widget } from './icons/common/Widget.js';"
    );

    const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
    expect(Object.keys(pkg.exports)).toContain('./Widget');
    expect(Object.keys(pkg.exports)).toContain('./Apple');

    const readme = readFileSync(join(root, 'README.md'), 'utf8');
    expect(readme).toContain('- `Widget` - Widget icon');
    expect(readme).toContain('<Widget size={24} />');

    const check = runGenerator(root, '--check');
    expect(check.status).toBe(0);
    expect(check.stdout).toContain('Registry is up to date.');
  });

  it('normalizes multi-line JSDoc descriptions', () => {
    const root = setupFixture({
      files: {
        enterprise: { Apple: iconSource('Apple', 'Apple logo') },
        so: { Linux: iconSource('Linux', 'Linux logo') },
        common: {
          Multi:
            '/**\n * Multi-line icon\n * with details\n */\nexport function Multi() { return null; }\n',
        },
      },
    });

    const result = runGenerator(root);
    expect(result.status).toBe(0);
    const readme = readFileSync(join(root, 'README.md'), 'utf8');
    expect(readme).toContain('- `Multi` - Multi-line icon with details');
    expect(readme).not.toContain('* Multi-line');
  });

  it('fails --check on stale outputs without writing files', () => {
    const root = setupFixture();
    expect(runGenerator(root).status).toBe(0);

    const readmePath = join(root, 'README.md');
    const staleReadme = readFileSync(readmePath, 'utf8').replace(
      'Widget icon',
      'stale'
    );
    writeFileSync(readmePath, staleReadme);
    const indexBefore = readFileSync(join(root, 'src', 'index.ts'), 'utf8');

    const check = runGenerator(root, '--check');
    expect(check.status).toBe(1);
    expect(check.stderr).toContain('Registry is out of date');
    expect(check.stderr).toContain('README.md');
    expect(readFileSync(readmePath, 'utf8')).toBe(staleReadme);
    expect(readFileSync(join(root, 'src', 'index.ts'), 'utf8')).toBe(
      indexBefore
    );
  });

  it('fails with a clear error when README markers are missing', () => {
    const root = setupFixture({
      readme: DEFAULT_README.replace('<!-- usage:end -->\n', ''),
    });

    const result = runGenerator(root);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain(
      'README.md is missing the <!-- usage:start --> ... <!-- usage:end --> block'
    );
  });

  it('fails with a clear error when README markers are duplicated', () => {
    const root = setupFixture({
      readme: DEFAULT_README.replace(
        '<!-- usage:start -->',
        '<!-- usage:start -->\n<!-- usage:start -->'
      ),
    });

    const result = runGenerator(root);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain(
      'README.md has duplicate <!-- usage:start --> markers'
    );
  });

  it('fails when a component name differs from its file name', () => {
    const root = setupFixture({
      files: {
        enterprise: { Apple: iconSource('Apple', 'Apple logo') },
        so: { Linux: iconSource('Linux', 'Linux logo') },
        common: { Wrong: iconSource('Other') },
      },
    });

    const result = runGenerator(root);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain(
      'common/Wrong.tsx must export a component named Wrong'
    );
  });

  it('fails when a group directory is missing', () => {
    const root = setupFixture({
      files: {
        enterprise: { Apple: iconSource('Apple', 'Apple logo') },
        common: { Widget: iconSource('Widget', 'Widget icon') },
      },
    });

    const result = runGenerator(root);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('Icon group directory not found: so');
  });

  it('rejects duplicate component names across groups', () => {
    const root = setupFixture({
      files: {
        enterprise: {
          Apple: iconSource('Apple', 'Apple logo'),
          Widget: iconSource('Widget', 'Enterprise widget'),
        },
        so: { Linux: iconSource('Linux', 'Linux logo') },
        common: {
          Widget: iconSource('Widget', 'Widget icon'),
        },
      },
    });

    const result = runGenerator(root);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain(
      'Duplicate icon component "Widget" found in enterprise/Widget.tsx and common/Widget.tsx'
    );
  });
});
