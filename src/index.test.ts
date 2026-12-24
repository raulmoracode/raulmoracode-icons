import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import * as icons from './index';

const SRC_DIR = dirname(fileURLToPath(import.meta.url));
const ROOT = join(SRC_DIR, '..');
const ICONS_SRC = join(SRC_DIR, 'icons');

const ICON_GROUPS = readdirSync(ICONS_SRC, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

const ICON_FILES = ICON_GROUPS.flatMap((group) => {
  const files = readdirSync(join(ICONS_SRC, group));
  return files
    .filter((file) => file.endsWith('.tsx') && !file.endsWith('.test.tsx'))
    .map((file) => ({
      group,
      name: file.replace(/\.tsx$/, ''),
      files,
    }));
});

const ICON_NAMES = ICON_FILES.map(({ name }) => name).sort();

const EXPORTED_NAMES = Object.keys(icons).sort();

const PACKAGE_JSON = JSON.parse(
  readFileSync(join(ROOT, 'package.json'), 'utf8')
) as { exports: Record<string, unknown> };

describe('Index exports', () => {
  it.each(ICON_NAMES)('exports %s', (name) => {
    expect(EXPORTED_NAMES).toContain(name);
  });

  it('exports every icon exactly once', () => {
    expect(EXPORTED_NAMES).toEqual(ICON_NAMES);
  });

  it('exports every icon as a component', () => {
    expect(
      Object.values(icons).every((icon) => typeof icon === 'function')
    ).toBe(true);
  });

  it.each(ICON_FILES)('$name has a sibling test file', ({ name, files }) => {
    expect(files).toContain(`${name}.test.tsx`);
  });

  it.each(ICON_FILES)(
    '$name has a matching package subpath export',
    ({ group, name }) => {
      expect(PACKAGE_JSON.exports[`./${name}`]).toEqual({
        types: `./dist/icons/${group}/${name}.d.ts`,
        import: `./dist/icons/${group}/${name}.js`,
      });
    }
  );
});
